// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Locale } from "../domain/types";
import { LocaleProvider } from "../i18n";
import { ContentPage } from "./ContentPage";

class MemoryStorage implements Storage {
  private items = new Map<string, string>();
  get length() { return this.items.size; }
  clear() { this.items.clear(); }
  getItem(key: string) { return this.items.get(key) ?? null; }
  key(index: number) { return Array.from(this.items.keys())[index] ?? null; }
  removeItem(key: string) { this.items.delete(key); }
  setItem(key: string, value: string) { this.items.set(key, value); }
}

function renderContentPage(storedLocale: Locale, pageId: string, routeLocale?: string) {
  window.localStorage.setItem("interview-creator-locale", storedLocale);
  const path = routeLocale ? `/${routeLocale}/${pageId}` : `/${pageId}`;
  return render(
    <LocaleProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/:pageId" element={<ContentPage />} />
          <Route path="/:routeLocale/:pageId" element={<ContentPage />} />
        </Routes>
      </MemoryRouter>
    </LocaleProvider>,
  );
}

beforeEach(() => {
  Object.defineProperty(window, "localStorage", { configurable: true, value: new MemoryStorage() });
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("fixed-route content pages", () => {
  it.each([
    ["en", undefined, "beispiele", "Gesprächsbeispiele und Startpunkte", "de"],
    ["fr", "en", "beispiele", "Examples", "en"],
    ["de", "fr", "beispiele", "Exemples", "fr"],
    ["nl", "es", "beispiele", "Ejemplos", "es"],
    ["en", "nl", "beispiele", "Voorbeelden", "nl"],
    ["fr", undefined, "unterstuetzung", "TalkCreator unterstützen", "de"],
    ["de", "en", "unterstuetzung", "Support TalkCreator", "en"],
    ["es", "fr", "unterstuetzung", "Soutenir TalkCreator", "fr"],
    ["nl", "es", "unterstuetzung", "Apoyar TalkCreator", "es"],
    ["en", "nl", "unterstuetzung", "TalkCreator ondersteunen", "nl"],
    ["fr", undefined, "hilfe", "Hilfe", "de"],
    ["de", "en", "hilfe", "Help", "en"],
    ["es", "fr", "hilfe", "Aide", "fr"],
    ["nl", "es", "hilfe", "Ayuda", "es"],
    ["en", "nl", "hilfe", "Hulp", "nl"],
    ["fr", undefined, "ueber", "Über TalkCreator", "de"],
    ["de", "en", "ueber", "About TalkCreator", "en"],
    ["es", "fr", "ueber", "À propos de TalkCreator", "fr"],
    ["nl", "es", "ueber", "Acerca de TalkCreator", "es"],
    ["en", "nl", "ueber", "Over TalkCreator", "nl"],
  ] satisfies Array<[Locale, Locale | undefined, string, string, Locale]>)(
    "renders the fixed %s route regardless of stored locale",
    async (storedLocale, routeLocale, pageId, heading, contentLocale) => {
      renderContentPage(storedLocale, pageId, routeLocale);
      expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
      expect(screen.getByRole("article")).toHaveAttribute("lang", contentLocale);
      expect(screen.queryByText(/authoritative|maßgeblich|fait foi|referencia|leidend/i)).not.toBeInTheDocument();
    },
  );

  it.each([
    ["agb", "Nutzungsbedingungen"],
    ["datenschutz", "Datenschutzhinweise"],
    ["impressum", "Impressum"],
  ])("renders German /%s legal content", async (pageId, heading) => {
    renderContentPage("en", pageId);
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "de");
    expect(screen.queryByText("Die deutsche Fassung ist für diese Rechtsseite maßgeblich. Der Text ist noch nicht freigegeben.")).not.toBeInTheDocument();
  });

  it.each(["en", "fr", "es", "nl"] satisfies Locale[])("rejects legal content at /%s/agb", async (locale) => {
    renderContentPage("en", "agb", locale);
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
  });

  it("keeps unknown content routes on the localized not-found state", async () => {
    renderContentPage("en", "unknown", "en");
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "en");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1, name: "Page not found" }));
  });

  it("rejects unsupported locale prefixes", async () => {
    renderContentPage("en", "hilfe", "de");
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
  });

  it("moves focus to content and restores the opening link when returning to the editor", async () => {
    window.localStorage.setItem("interview-creator-locale", "en");
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Link to="/en/hilfe">Open help</Link>
          <Routes>
            <Route path="/" element={<h1>Editor</h1>} />
            <Route path="/:pageId" element={<ContentPage />} />
            <Route path="/:routeLocale/:pageId" element={<ContentPage />} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>,
    );
    const openingLink = screen.getByRole("link", { name: "Open help" });
    openingLink.focus();
    fireEvent.click(openingLink);
    const heading = await screen.findByRole("heading", { level: 1, name: "Help" });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    fireEvent.click(screen.getByRole("link", { name: "Back to editor" }));
    await waitFor(() => expect(document.activeElement).toBe(openingLink));
  });

  it("opens external content links safely in a new tab", async () => {
    renderContentPage("de", "unterstuetzung", "en");
    const coffee = await screen.findByRole("link", { name: /Support TalkCreator through Buy Me a Coffee/ });
    expect(coffee).toHaveAttribute("href", "https://www.buymeacoffee.com/Haake");
    expect(coffee).toHaveAttribute("target", "_blank");
    expect(coffee).toHaveAttribute("rel", "noopener noreferrer");
    expect(coffee.querySelector("svg")).toBeInTheDocument();
    const providerPrivacy = screen.getByRole("link", { name: /Buy Me a Coffee’s privacy policy/ });
    expect(providerPrivacy).toHaveAttribute("href", "https://buymeacoffee.com/privacy-policy");
    expect(providerPrivacy).toHaveAttribute("target", "_blank");
    expect(providerPrivacy).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: /Report a bug or suggest a feature/ })).not.toHaveAttribute("target");
  });
});
