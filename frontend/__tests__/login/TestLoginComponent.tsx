import React from "react";
import { render, act, cleanup } from "@testing-library/react";
import LoginRefreshComponent from "../../app/LoginRefreshComponent";
import { JwtDataShape } from "../../app/DecodedProfile";

jest.mock("../../app/OAuth2Helper");

describe("LoginRefreshComponent", () => {
  const tokenUri = "https://fake-token-uri";

  const makeLoginData = (expiresIn: number): JwtDataShape => {
    const now = Date.now() / 1000;

    return {
      aud: "my-audience",
      iss: "my-idP",
      iat: now - 3600,
      exp: now + expiresIn,
    };
  };

  const makeCallbacks = () => ({
    onLoginExpired: jest.fn(),
    onLoginRefreshed: jest.fn(),
    onLoggedOut: jest.fn(),
    onLoginCantRefresh: jest.fn(),
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-01-01T12:00:00Z"));
    jest.spyOn(window, "setInterval");
  });

  afterEach(() => {
    cleanup();
    jest.clearAllTimers();
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("should set up an interval on load to check login state", () => {
    const callbacks = makeCallbacks();

    render(
        <LoginRefreshComponent
            loginData={makeLoginData(3600)}
            tokenUri={tokenUri}
            {...callbacks}
        />
    );

    expect(window.setInterval).toHaveBeenCalledTimes(1);
    expect(window.setInterval).toHaveBeenCalledWith(
        expect.any(Function),
        60000
    );

    expect(callbacks.onLoginExpired).not.toHaveBeenCalled();
  });

  it("should fire a callback if the login was successfully refreshed", async () => {
    const callbacks = makeCallbacks();
    const mockRefresh = jest.fn().mockResolvedValue(undefined);

    render(
        <LoginRefreshComponent
            loginData={makeLoginData(90)}
            tokenUri={tokenUri}
            overrideRefreshLogin={mockRefresh}
            {...callbacks}
        />
    );

    await act(async () => {
      jest.advanceTimersByTime(60001);
    });

    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(mockRefresh).toHaveBeenCalledWith(tokenUri);

    expect(callbacks.onLoginRefreshed).toHaveBeenCalledTimes(1);
    expect(callbacks.onLoginExpired).not.toHaveBeenCalled();
    expect(callbacks.onLoginCantRefresh).not.toHaveBeenCalled();
    expect(callbacks.onLoggedOut).not.toHaveBeenCalled();
  });

  it("should fire a callback if the refresh failed", async () => {
    const callbacks = makeCallbacks();
    const mockRefresh = jest.fn().mockRejectedValue("Something went bang");

    render(
        <LoginRefreshComponent
            loginData={makeLoginData(90)}
            tokenUri={tokenUri}
            overrideRefreshLogin={mockRefresh}
            {...callbacks}
        />
    );

    await act(async () => {
      jest.advanceTimersByTime(60001);
    });

    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(callbacks.onLoginCantRefresh).toHaveBeenCalledTimes(1);
    expect(callbacks.onLoginCantRefresh).toHaveBeenCalledWith(
        "Something went bang"
    );

    expect(callbacks.onLoginRefreshed).not.toHaveBeenCalled();
    expect(callbacks.onLoggedOut).not.toHaveBeenCalled();
    expect(callbacks.onLoginExpired).not.toHaveBeenCalled();
  });

  it("should alert the parent when the login actually expires", async () => {
    const callbacks = makeCallbacks();
    const mockRefresh = jest.fn().mockRejectedValue("Something went bang");

    render(
        <LoginRefreshComponent
            loginData={makeLoginData(-10)}
            tokenUri={tokenUri}
            overrideRefreshLogin={mockRefresh}
            {...callbacks}
        />
    );

    await act(async () => {
      jest.advanceTimersByTime(60001);
    });

    expect(callbacks.onLoginCantRefresh).toHaveBeenCalledTimes(1);
    expect(callbacks.onLoginExpired).toHaveBeenCalledTimes(1);
    expect(callbacks.onLoginRefreshed).not.toHaveBeenCalled();
    expect(callbacks.onLoggedOut).not.toHaveBeenCalled();
  });

  it("should not attempt to refresh a token that is not near expiry", async () => {
    const callbacks = makeCallbacks();
    const mockRefresh = jest.fn().mockResolvedValue(undefined);

    render(
        <LoginRefreshComponent
            loginData={makeLoginData(3600)}
            tokenUri={tokenUri}
            overrideRefreshLogin={mockRefresh}
            {...callbacks}
        />
    );

    await act(async () => {
      jest.advanceTimersByTime(60001);
    });

    expect(mockRefresh).not.toHaveBeenCalled();
    expect(callbacks.onLoginExpired).not.toHaveBeenCalled();
    expect(callbacks.onLoginRefreshed).not.toHaveBeenCalled();
    expect(callbacks.onLoginCantRefresh).not.toHaveBeenCalled();
  });

  it("should remove the interval when unmounted", () => {
    const callbacks = makeCallbacks();

    const { unmount } = render(
        <LoginRefreshComponent
            loginData={makeLoginData(3600)}
            tokenUri={tokenUri}
            {...callbacks}
        />
    );

    expect(jest.getTimerCount()).toBe(1);

    unmount();

    expect(jest.getTimerCount()).toBe(0);
  });
});
