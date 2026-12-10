// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import { LocaleProvider } from "../../i18n";
import { Header } from "./Header";

afterEach(() => cleanup());

describe("language selection", () => {
  it("shows flags with accessible full locale names and remains usable when localStorage is blocked", () => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem() { throw new DOMException("Blocked", "SecurityError"); },
        setItem() { throw new DOMException("Blocked", "SecurityError"); },
      },
    });

    render(
      <LocaleProvider>
        <MemoryRouter><Header /></MemoryRouter>
      </LocaleProvider>,
    );

    const select = screen.getByRole("combobox", { name: "Select language" });
    // The label text is visually hidden, so a screen reader announces the
    // language once, as the name of the select.
    expect(screen.getByText("Select language", { selector: "span" })).toHaveAttribute("data-creator-sr-only");
    expect(Array.from((select as HTMLSelectElement).options).map((option) => option.textContent)).toEqual([
      "🇩🇪", "🇬🇧", "🇫🇷", "🇪🇸", "🇳🇱",
    ]);

    expect(screen.getByRole("option", { name: "Français" })).toHaveAttribute("lang", "fr");

    const trigger = screen.getByRole("button", { name: "Menu" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    for (const [label, href] of [["Help", "/hilfe"], ["Contact", "/kontakt"], ["Examples", "/beispiele"], ["About", "/ueber"], ["Terms", "/agb"], ["Privacy", "/datenschutz"], ["Legal", "/impressum"]]) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole("link", { name: /talkcreator/i })).toHaveAttribute("href", "/");

    fireEvent.change(select, { target: { value: "fr" } });

    expect(select).toHaveValue("fr");
    expect(document.documentElement).toHaveAttribute("lang", "fr");
    expect(document.title).toBe("TalkCreator");
  });
});
