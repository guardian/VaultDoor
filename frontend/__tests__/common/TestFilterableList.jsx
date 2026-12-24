import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import FilterableList from "../../app/common/FilterableList";

describe("FilterableList", () => {
  const endpoint = "http://mock-server/endpoint";

  const mockData = [
    { name: "row1", value: "value1" },
    { name: "row2", value: "value2" },
    { name: "row3", value: "value3" },
  ];

  const defaultProps = {
    value: "",
    size: 5,
    unfilteredContentFetchUrl: endpoint,
    fetchUrlFilterQuery: "oid",
  };

  function renderList(overrides = {}) {
    const onChange = jest.fn();
    const onFiltered = jest.fn();

    const result = render(
        <FilterableList
            {...defaultProps}
            onChange={onChange}
            onFiltered={onFiltered}
            {...overrides}
        />
    );

    return {
      ...result,
      onChange,
      onFiltered,
      listbox: screen.getByRole("listbox"),
      searchbox: screen.getByRole("textbox"),
    };
  }

  beforeEach(() => {
    fetch.resetMocks();
    fetch.mockResponse(JSON.stringify(mockData));
  });

  it("should load data on mount", async () => {
    const converter = jest.fn((data) => data);

    const { listbox, onFiltered } = renderList({
      unfilteredContentConverter: converter,
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
        `${endpoint}?oid=`,
        expect.objectContaining({
          method: "GET",
          credentials: "omit",
        })
    );

    expect(converter).toHaveBeenCalledWith(mockData);

    const options = within(listbox).getAllByRole("option");

    expect(options.map((option) => option.textContent)).toEqual([
      "row1",
      "row2",
      "row3",
    ]);

    expect(options.map((option) => option.value)).toEqual([
      "value1",
      "value2",
      "value3",
    ]);
  });

  it("should load data on textbox change with a GET request", async () => {
    const { listbox, searchbox, onFiltered } = renderList();

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    fetch.mockResponseOnce(
        JSON.stringify([{ name: "test result", value: "test-value" }])
    );

    fireEvent.change(searchbox, {
      target: { value: "test" },
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("test");
    });

    expect(fetch).toHaveBeenCalledTimes(2);

    expect(fetch).toHaveBeenNthCalledWith(
        2,
        `${endpoint}?oid=test`,
        expect.objectContaining({
          method: "GET",
          credentials: "omit",
        })
    );

    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(1);
    expect(options[0].textContent).toBe("test result");
    expect(options[0].value).toBe("test-value");
  });

  it("should perform a PUT request with a body from the makeSearchDoc callback", async () => {
    const makeSearchDoc = jest.fn((search) => ({
      some: "key",
      search,
    }));

    const { listbox, searchbox, onFiltered } = renderList({
      makeSearchDoc,
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    fireEvent.change(searchbox, {
      target: { value: "test" },
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("test");
    });

    expect(fetch).toHaveBeenCalledTimes(2);

    expect(makeSearchDoc).toHaveBeenCalledTimes(2);
    expect(makeSearchDoc).toHaveBeenNthCalledWith(1, "");
    expect(makeSearchDoc).toHaveBeenNthCalledWith(2, "test");

    expect(fetch).toHaveBeenNthCalledWith(1, endpoint, {
      method: "PUT",
      credentials: "omit",
      body: JSON.stringify({ some: "key", search: "" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(fetch).toHaveBeenNthCalledWith(2, endpoint, {
      method: "PUT",
      credentials: "omit",
      body: JSON.stringify({ some: "key", search: "test" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(within(listbox).getAllByRole("option")).toHaveLength(3);
  });

  it("should pass data through a provided content converter callback", async () => {
    const converter = jest.fn(() => [
      { name: "Converted row", value: "converted-value" },
    ]);

    const { listbox, searchbox, onFiltered } = renderList({
      unfilteredContentConverter: converter,
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    fireEvent.change(searchbox, {
      target: { value: "test" },
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("test");
    });

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(converter).toHaveBeenCalledTimes(2);
    expect(converter).toHaveBeenCalledWith(mockData);

    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(1);
    expect(options[0].textContent).toBe("Converted row");
    expect(options[0].value).toBe("converted-value");
  });

  it("should call the onChange callback when something is selected", async () => {
    const { listbox, onChange, onFiltered } = renderList({
      value: "value1",
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    fireEvent.change(listbox, {
      target: { value: "value2" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("value2");
  });

  it("should set the value and size of the select box from props", async () => {
    const { listbox, onFiltered } = renderList({
      value: "value2",
      size: 5,
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    expect(listbox.value).toBe("value2");
    expect(listbox.size).toBe(5);

    const selectedOption = within(listbox).getByRole("option", {
      name: "row2",
    });

    expect(selectedOption.selected).toBe(true);
  });

  it("should populate with unfilteredContent if supplied", async () => {
    const { listbox, onFiltered } = renderList({
      unfilteredContentFetchUrl: undefined,
      unfilteredContent: [...mockData],
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(3);
    expect(options[0].value).toBe("value1");
    expect(options[0].textContent).toBe("row1");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("should filter static content without making a server request", async () => {
    const { listbox, searchbox, onFiltered } = renderList({
      unfilteredContentFetchUrl: undefined,
      unfilteredContent: [...mockData],
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    fireEvent.change(searchbox, {
      target: { value: "ROW2" },
    });

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("ROW2");
      expect(within(listbox).getAllByRole("option")).toHaveLength(1);
    });

    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(1);
    expect(options[0].value).toBe("value2");
    expect(options[0].textContent).toBe("row2");

    fireEvent.change(searchbox, {
      target: { value: "" },
    });

    await waitFor(() => {
      expect(within(listbox).getAllByRole("option")).toHaveLength(3);
      expect(onFiltered).toHaveBeenLastCalledWith("");
    });

    expect(fetch).not.toHaveBeenCalled();
  });

  it("should display options in alphabetical order", async () => {
    fetch.mockResponseOnce(
        JSON.stringify([
          { name: "Zulu", value: "z" },
          { name: "Alpha", value: "a" },
          { name: "Bravo", value: "b" },
        ])
    );

    const { listbox, onFiltered } = renderList();

    await waitFor(() => {
      expect(onFiltered).toHaveBeenCalledWith("");
    });

    expect(
        within(listbox)
            .getAllByRole("option")
            .map((option) => option.textContent)
    ).toEqual(["Alpha", "Bravo", "Zulu"]);
  });
});