// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Locale } from "../domain/types";
import { LocaleProvider } from "../i18n";
import { SessionProvider } from "../shared/SessionProvider";
import { SupportPage } from "./SupportPage";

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

describe("support page", () => {
  it.each([
    [
      "de",
      "Unterstützen",
      "Wenn dir die App hilft, spendier mir einen Kaffee",
      "Kaffee spendieren",
      "Auch ohne Geld helfen",
      "Fehler melden",
      "Funktion vorschlagen",
    ],
    [
      "en",
      "Support",
      "If the app helps you, buy me a coffee",
      "Buy me a coffee",
      "Help without paying",
      "Report an error",
      "Suggest a feature",
    ],
    [
      "fr",
      "Soutenir",
      "Si l’application vous aide, offrez-moi un café",
      "Offrir un café",
      "Aider sans payer",
      "Signaler un bug",
      "Proposer une fonctionnalité",
    ],
    [
      "es",
      "Apoyar",
      "Si la aplicación te ayuda, invítame a un café",
      "Invitar a un café",
      "Ayudar sin pagar",
      "Informar de un error",
      "Proponer una función",
    ],
    [
      "nl",
      "Steunen",
      "Als de app je helpt, trakteer me op een koffie",
      "Trakteer op koffie",
      "Helpen zonder te betalen",
      "Een fout melden",
      "Een functie voorstellen",
    ],
  ] satisfies Array<[Locale, string, string, string, string, string, string]>)(
    "renders %s support hero, coffee CTA, non-financial links, and contact email",
    async (locale, title, heroHeading, coffeeLabel, otherHeading, reportLabel, suggestLabel) => {
      window.localStorage.setItem("interview-creator-locale", locale);

      render(
        <LocaleProvider>
          <MemoryRouter initialEntries={["/unterstuetzung"]}>
            <SessionProvider>
              <Routes>
                <Route path="/unterstuetzung" element={<SupportPage />} />
              </Routes>
            </SessionProvider>
          </MemoryRouter>
        </LocaleProvider>,
      );

      expect(await screen.findByRole("heading", { level: 1, name: title })).toBeInTheDocument();
      expect(screen.getByRole("article")).toHaveAttribute("lang", locale);
      expect(screen.getByRole("heading", { level: 2, name: heroHeading })).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 2, name: otherHeading })).toBeInTheDocument();

      const coffee = screen.getByRole("link", { name: new RegExp(coffeeLabel) });
      expect(coffee).toHaveAttribute("href", "https://www.buymeacoffee.com/Haake");
      expect(coffee).toHaveAttribute("target", "_blank");
      expect(coffee).toHaveAttribute("rel", "noopener noreferrer");

      const report = screen.getByRole("link", { name: new RegExp(reportLabel) });
      expect(report).toHaveAttribute(
        "href",
        "https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1",
      );
      expect(report).toHaveAttribute("target", "_blank");
      expect(report).toHaveAttribute("rel", "noopener noreferrer");

      const suggest = screen.getByRole("link", { name: new RegExp(suggestLabel) });
      expect(suggest).toHaveAttribute(
        "href",
        "https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24",
      );
      expect(suggest).toHaveAttribute("target", "_blank");
      expect(suggest).toHaveAttribute("rel", "noopener noreferrer");

      const mail = screen.getByRole("link", { name: "apps@haak3.de" });
      expect(mail).toHaveAttribute("href", "mailto:apps@haak3.de");
      expect(mail).not.toHaveAttribute("target");
    },
  );

  it("moves focus to the heading and restores the opening link on return", async () => {
    window.localStorage.setItem("interview-creator-locale", "de");

    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Link to="/unterstuetzung">Unterstützen öffnen</Link>
          <SessionProvider>
            <Routes>
              <Route path="/" element={<h1>Editor</h1>} />
              <Route path="/unterstuetzung" element={<SupportPage />} />
            </Routes>
          </SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    const openingLink = screen.getByRole("link", { name: "Unterstützen öffnen" });
    openingLink.focus();
    fireEvent.click(openingLink);

    const heading = await screen.findByRole("heading", { level: 1, name: "Unterstützen" });
    await waitFor(() => expect(document.activeElement).toBe(heading));

    fireEvent.click(screen.getByRole("link", { name: "Startauswahl" }));
    await waitFor(() => expect(document.activeElement).toBe(openingLink));
  });
});
