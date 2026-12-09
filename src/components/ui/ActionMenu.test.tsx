// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ActionMenu } from "./ActionMenu";

afterEach(() => cleanup());

describe("ActionMenu", () => {
  it("exposes the expanded state and closes on Escape with focus on the trigger", () => {
    render(
      <ActionMenu label="Projekt">
        {(close) => (
          <button onClick={close} type="button">Laden</button>
        )}
      </ActionMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Projekt" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Laden" })).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const item = screen.getByRole("button", { name: "Laden" });
    expect(item).toBeVisible();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);
  });

  it("closes when the pointer presses outside of the menu", () => {
    render(
      <div>
        <ActionMenu label="Projekt">
          {() => <button type="button">Laden</button>}
        </ActionMenu>
        <button type="button">Außen</button>
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Projekt" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(screen.getByRole("button", { name: "Außen" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
