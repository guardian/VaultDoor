import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import MetadataTabView from "../../app/metadata/MetadataTabView.jsx";

describe("MetadataTabView.breakdownMetadataString", () => {
  it("should split a comma separated list of key=value into an object", () => {
    const totest = new MetadataTabView({
      metaDataString: "key1=value1,key2=value2,  key3=value3",
    });

    const result = totest.breakdownMetadataString();

    expect(result).toEqual({
      key1: "value1",
      key2: "value2",
      key3: "value3",
    });
  });
});

describe("MetadataTabView", () => {
  const tabNames = ["tab1", "tab2"];
  const prefixes = ["t1", "t2"];
  const mdString =
      "t1keything=value,t2keything=value2,t3keything=value3,t2keyother=value4";

  it("should render metadata for the first tab by default", () => {
    render(
        <MetadataTabView
            tabNames={tabNames}
            tabPrefixes={prefixes}
            metaDataString={mdString}
        />
    );

    expect(screen.getAllByRole("row").length).toBe(1);

    expect(screen.getByText("t1keything")).not.toBeNull();
    expect(screen.getByText("value")).not.toBeNull();

    expect(screen.queryByText("t2keything")).toBeNull();
    expect(screen.queryByText("t2keyother")).toBeNull();
    expect(screen.queryByText("t3keything")).toBeNull();
  });

  it("should render a table for only the given keys", () => {
    render(
        <MetadataTabView
            tabNames={tabNames}
            tabPrefixes={prefixes}
            metaDataString={mdString}
        />
    );

    fireEvent.click(screen.getByText("tab2"));

    const rows = screen.getAllByRole("row");

    expect(rows.length).toBe(2);

    expect(rows[0].cells[0].textContent).toBe("t2keyother");
    expect(rows[0].cells[1].textContent).toBe("value4");

    expect(rows[1].cells[0].textContent).toBe("t2keything");
    expect(rows[1].cells[1].textContent).toBe("value2");

    expect(screen.queryByText("t1keything")).toBeNull();
    expect(screen.queryByText("t3keything")).toBeNull();
  });

  it("should display the original metadata when switching back to the first tab", () => {
    render(
        <MetadataTabView
            tabNames={tabNames}
            tabPrefixes={prefixes}
            metaDataString={mdString}
        />
    );

    fireEvent.click(screen.getByText("tab2"));

    expect(screen.getAllByRole("row").length).toBe(2);

    fireEvent.click(screen.getByText("tab1"));

    expect(screen.getAllByRole("row").length).toBe(1);
    expect(screen.getByText("t1keything")).not.toBeNull();
    expect(screen.queryByText("t2keything")).toBeNull();
    expect(screen.queryByText("t2keyother")).toBeNull();
  });
});