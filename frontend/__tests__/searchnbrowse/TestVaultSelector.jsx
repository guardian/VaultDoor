import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VaultSelector from "../../app/searchnbrowse/VaultSelector";

describe("VaultSelector", () => {
  beforeEach(() => {
    fetchMock.resetMocks();
    fetchMock.doMock();

    fetchMock.mockResponse(
        JSON.stringify([
          { vaultId: "fake-id-1", name: "Vault 1" },
          { vaultId: "fake-id-2", name: "Vault 2" },
        ])
    );
  });

  afterEach(() => {
    fetchMock.resetMocks();
    fetchMock.dontMock();
  });

  it("should render a dropdown of all vaults", async () => {
    const vaultChangedCb = jest.fn();

    render(
        <VaultSelector
            currentvault=""
            vaultWasChanged={vaultChangedCb}
        />
    );

    const options = await screen.findAllByRole("option");

    expect(options.length).toBe(2);

    expect(options[0].textContent).toBe("Vault 2");
    expect(options[0].value).toBe("fake-id-2");

    expect(options[1].textContent).toBe("Vault 1");
    expect(options[1].value).toBe("fake-id-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/vault");
  });

  it("should automatically select the first vault if none is selected", async () => {
    const vaultChangedCb = jest.fn();

    render(
        <VaultSelector
            currentvault=""
            vaultWasChanged={vaultChangedCb}
        />
    );

    await waitFor(() => {
      expect(vaultChangedCb).toHaveBeenCalledTimes(1);
      expect(vaultChangedCb).toHaveBeenCalledWith("fake-id-2");
    });
  });

  it("should preserve an existing vault selection", async () => {
    const vaultChangedCb = jest.fn();

    render(
        <VaultSelector
            currentvault="fake-id-1"
            vaultWasChanged={vaultChangedCb}
        />
    );

    await screen.findAllByRole("option");

    const selector = screen.getByRole("combobox");

    expect(selector.value).toBe("fake-id-1");
    expect(vaultChangedCb).not.toHaveBeenCalled();
  });

  it("should invoke the callback when a different vault is selected", async () => {
    const vaultChangedCb = jest.fn();

    render(
        <VaultSelector
            currentvault="fake-id-1"
            vaultWasChanged={vaultChangedCb}
        />
    );

    await screen.findAllByRole("option");

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "fake-id-2" },
    });

    expect(vaultChangedCb).toHaveBeenCalledTimes(1);
    expect(vaultChangedCb).toHaveBeenCalledWith("fake-id-2");
  });
});