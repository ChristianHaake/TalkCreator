// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SessionProvider } from "../shared/SessionProvider";
import { LocaleProvider } from "../i18n";
import { ContactPage } from "./ContactPage";

class MemoryStorage implements Storage {
  private items = new Map<string, string>();

  get length() {
    return this.items.size;
  }

  clear() {
    this.items.clear();
  }

  getItem(key: string) {
    return this.items.get(key) ?? null;
  }

  key(index: number) {
    return Array.from(this.items.keys())[index] ?? null;
  }

  removeItem(key: string) {
    this.items.delete(key);
  }

  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
}

beforeEach(() => {
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: new MemoryStorage(),
  });
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("contact page", () => {
  beforeEach(() => {
    window.localStorage.setItem("interview-creator-locale", "de");
  });

  it("shows the general contact address and the confirmed profiles with safe external links", async () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/kontakt"]}>
          <SessionProvider><Routes>
            <Route path="/kontakt" element={<ContactPage />} />
          </Routes></SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Kontakt" })).toBeInTheDocument();

    const mail = screen.getByRole("link", { name: "apps@haak3.de" });
    expect(mail).toHaveAttribute("href", "mailto:apps@haak3.de");
    expect(mail).not.toHaveAttribute("target");

    for (const [name, href] of [
      ["LinkedIn", "https://www.linkedin.com/in/christianhaake/"],
      ["Instagram", "https://www.instagram.com/_haake/"],
      ["Threads", "https://www.threads.com/@_haake"],
    ]) {
      const profile = screen.getByRole("link", { name: new RegExp(name) });
      expect(profile).toHaveAttribute("href", href);
      expect(profile).toHaveAttribute("target", "_blank");
      expect(profile).toHaveAttribute("rel", "noopener noreferrer");
      expect(profile.querySelector("svg")).toBeInTheDocument();
    }
  });

  it("moves focus to the heading and restores the opening link on return", async () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Link to="/kontakt">Kontakt öffnen</Link>
          <SessionProvider><Routes>
            <Route path="/" element={<h1>Editor</h1>} />
            <Route path="/kontakt" element={<ContactPage />} />
          </Routes></SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    const openingLink = screen.getByRole("link", { name: "Kontakt öffnen" });
    openingLink.focus();
    fireEvent.click(openingLink);

    const heading = await screen.findByRole("heading", { level: 1, name: "Kontakt" });
    await waitFor(() => expect(document.activeElement).toBe(heading));

    fireEvent.click(screen.getByRole("link", { name: "Startauswahl" }));
    await waitFor(() => expect(document.activeElement).toBe(openingLink));
  });
});
