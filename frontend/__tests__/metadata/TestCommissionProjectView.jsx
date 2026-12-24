import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CommissionProjectView from "../../app/metadata/CommissionProjectView.jsx";

describe("CommissionProjectView", () => {
  it("should display an unordered list of working group->commission->project->master", () => {
    const testitem = {
      gnmMetadata: {
        type: "Rushes",
        workingGroupName: "Some WG",
        commissionName: "Some commission",
        projectName: "Some project",
        masterName: "Some master",
      },
    };

    const { container } = render(
        <CommissionProjectView entry={testitem} />
    );

    const items = container.querySelectorAll("li");

    expect(items.length).toBe(4);
    expect(items[0].textContent).toBe("Some WG");
    expect(items[1].textContent).toBe("Some commission");
    expect(items[2].textContent).toBe("Some project");
    expect(items[3].textContent).toBe("Some master");
    expect(items[3].style.display).toBe("inherit");
    expect(container.querySelector("ul")).not.toBeNull();
  });

  it("should hide the master entry if it is not set", () => {
    const testitem = {
      gnmMetadata: {
        type: "Rushes",
        workingGroupName: "Some WG",
        commissionName: "Some commission",
        projectName: "Some project",
      },
    };

    const { container } = render(
        <CommissionProjectView entry={testitem} />
    );

    const items = container.querySelectorAll("li");

    expect(items.length).toBe(4);
    expect(items[0].textContent).toBe("Some WG");
    expect(items[1].textContent).toBe("Some commission");
    expect(items[2].textContent).toBe("Some project");
    expect(items[3].style.display).toBe("none");
  });

  it("should display placeholder text if there is no working group set", () => {
    const testitem = {
      gnmMetadata: {
        type: "Rushes",
        commissionName: "Some commission",
        projectName: "Some project",
        masterName: "Some master",
      },
    };

    const { container } = render(
        <CommissionProjectView entry={testitem} />
    );

    const items = container.querySelectorAll("li");

    expect(items.length).toBe(4);
    expect(items[0].textContent).toBe("(no working group)");
    expect(items[1].textContent).toBe("Some commission");
    expect(items[2].textContent).toBe("Some project");
    expect(items[3].textContent).toBe("Some master");
    expect(items[3].style.display).toBe("inherit");
  });

  it("should display an empty div if item is not set", () => {
    const { container } = render(
        <CommissionProjectView entry={null} />
    );

    expect(container.querySelectorAll("li").length).toBe(0);
    expect(container.querySelectorAll("div").length).toBe(1);
    expect(container.firstElementChild.textContent).toBe("");
    expect(
        container.firstElementChild.classList.contains("comm-project-locator")
    ).toBe(true);
  });

  it("should display an empty div if the item has no gnmMetadata field", () => {
    const testitem = {
      key: "value",
    };

    const { container } = render(
        <CommissionProjectView entry={testitem} />
    );

    expect(container.querySelectorAll("li").length).toBe(0);
    expect(container.querySelectorAll("div").length).toBe(1);
    expect(container.firstElementChild.textContent).toBe("");
    expect(
        container.firstElementChild.classList.contains("comm-project-locator")
    ).toBe(true);
  });

  it("should hide the div if gnm type is not set", () => {
    const testitem = {
      gnmMetadata: {
        commissionName: "Some commission",
        projectName: "Some project",
        masterName: "Some master",
      },
    };

    const { container } = render(
        <CommissionProjectView entry={testitem} />
    );

    const locator = container.querySelector(
        "div.comm-project-locator"
    );

    expect(locator).not.toBeNull();
    expect(locator.style.display).toBe("none");
  });

  it("should invoke the callback when a clickable project is clicked", () => {
    const mockCb = jest.fn();

    const testitem = {
      gnmMetadata: {
        type: "Rushes",
        projectName: "Some project",
      },
    };

    render(
        <CommissionProjectView
            entry={testitem}
            clickable={true}
            onProjectClicked={mockCb}
        />
    );

    const project = screen.getByText("Some project");

    expect(project.classList.contains("clickable")).toBe(true);

    fireEvent.click(project);

    expect(mockCb).toHaveBeenCalledTimes(1);
  });

  it("should not invoke the callback when the project is not clickable", () => {
    const mockCb = jest.fn();

    const testitem = {
      gnmMetadata: {
        type: "Rushes",
        projectName: "Some project",
      },
    };

    render(
        <CommissionProjectView
            entry={testitem}
            clickable={false}
            onProjectClicked={mockCb}
        />
    );

    const project = screen.getByText("Some project");

    expect(project.classList.contains("clickable")).toBe(false);

    fireEvent.click(project);

    expect(mockCb).not.toHaveBeenCalled();
  });
});