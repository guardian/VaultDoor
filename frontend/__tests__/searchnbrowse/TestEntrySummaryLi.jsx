import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import EntrySummaryLi from "../../app/searchnbrowse/EntrySummaryLi";

describe("EntrySummaryLi", () => {
  const fakeEntry = {
    oid: "1234567",
    attributes: {
      name: "path/to/some/file.mxf",
      size: 1234,
      ctime: "2020-01-02T03:04:05Z",
    },
    metadata: "KEY=value, ANOTHERKEY=anothervalue",
  };

  it("should render a list entry with the given object details", () => {
    const mockCb = jest.fn();

    const { container } = render(
        <ul>
          <EntrySummaryLi entry={fakeEntry} entryClickedCb={mockCb} />
        </ul>
    );

    const listItem = screen.getByRole("listitem");

    expect(listItem.classList.contains("clickable")).toBe(true);
    expect(container.querySelector("p.filename").textContent).toBe(
        "file.mxf"
    );

    const sups = container.querySelectorAll("p.supplementary");

    expect(sups.length).toBe(2);
    expect(sups[0].textContent).toBe("1234 ");
    expect(sups[1].textContent).toBe("2020-01-02T03:04:05Z");
    expect(container.querySelector("#delete-icon")).toBeNull();
  });

  it("should show a rubbish bin icon if MXFS_INTRASH=true", () => {
    const mockCb = jest.fn();

    const trashedEntry = {
      ...fakeEntry,
      metadata: "KEY=value, ANOTHERKEY=anothervalue, MXFS_INTRASH=true",
    };

    const { container } = render(
        <ul>
          <EntrySummaryLi entry={trashedEntry} entryClickedCb={mockCb} />
        </ul>
    );

    const listItem = screen.getByRole("listitem");

    expect(listItem.classList.contains("clickable")).toBe(true);
    expect(container.querySelector("p.filename").textContent).toBe(
        "file.mxf"
    );

    const sups = container.querySelectorAll("p.supplementary");

    expect(sups.length).toBe(2);
    expect(sups[1].textContent).toBe("2020-01-02T03:04:05Z");
    expect(container.querySelectorAll("#delete-icon").length).toBe(1);
  });

  it("should invoke the callback with the entry when clicked", () => {
    const mockCb = jest.fn();

    render(
        <ul>
          <EntrySummaryLi entry={fakeEntry} entryClickedCb={mockCb} />
        </ul>
    );

    fireEvent.click(screen.getByRole("listitem"));

    expect(mockCb).toHaveBeenCalledTimes(1);
    expect(mockCb).toHaveBeenCalledWith(fakeEntry);
  });
});
