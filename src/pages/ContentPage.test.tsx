// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Locale } from "../domain/types";
import { SessionProvider } from "../shared/SessionProvider";
import { LocaleProvider } from "../i18n";
import { ContentPage } from "./ContentPage";
import { Header } from "../components/layout/Header";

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

function renderContentPage(locale: Locale, pageId: string) {
  window.localStorage.setItem("interview-creator-locale", locale);

  return render(
    <LocaleProvider>
      <MemoryRouter initialEntries={[`/${pageId}`]}>
        <SessionProvider><Routes>
          <Route path="/:pageId" element={<ContentPage />} />
        </Routes></SessionProvider>
      </MemoryRouter>
    </LocaleProvider>,
  );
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

describe("localized content pages", () => {
  it.each([
    ["de", "beispiele", "Gesprächsbeispiele und Startpunkte"],
    ["en", "beispiele", "Examples"],
    ["fr", "beispiele", "Exemples"],
    ["es", "beispiele", "Ejemplos"],
    ["nl", "beispiele", "Voorbeelden"],
    ["de", "unterstuetzung", "TalkCreator unterstützen"],
    ["en", "unterstuetzung", "Support TalkCreator"],
    ["fr", "unterstuetzung", "Soutenir TalkCreator"],
    ["es", "unterstuetzung", "Apoyar TalkCreator"],
    ["nl", "unterstuetzung", "TalkCreator ondersteunen"],
    ["de", "hilfe", "Hilfe"],
    ["en", "hilfe", "Help"],
    ["fr", "hilfe", "Aide"],
    ["es", "hilfe", "Ayuda"],
    ["nl", "hilfe", "Hulp"],
    ["de", "ueber", "Über TalkCreator"],
    ["en", "ueber", "About TalkCreator"],
    ["fr", "ueber", "À propos de TalkCreator"],
    ["es", "ueber", "Acerca de TalkCreator"],
    ["nl", "ueber", "Over TalkCreator"],
    ["de", "unterstuetzung", "TalkCreator unterstützen"],
    ["en", "unterstuetzung", "Support TalkCreator"],
    ["fr", "unterstuetzung", "Soutenir TalkCreator"],
    ["es", "unterstuetzung", "Apoyar TalkCreator"],
    ["nl", "unterstuetzung", "TalkCreator ondersteunen"],
  ] satisfies Array<[Locale, string, string]>)(
    "renders %s /%s content in the selected language",
    async (locale, pageId, heading) => {
      renderContentPage(locale, pageId);

      expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
      expect(screen.getByRole("article")).toHaveAttribute("lang", locale);
      expect(screen.queryByText(/authoritative|maßgeblich|fait foi|referencia|leidend/i)).not.toBeInTheDocument();
    },
  );

  it.each([
    ["agb", "Nutzungsbedingungen"],
    ["datenschutz", "Datenschutzhinweise"],
    ["impressum", "Impressum"],
  ])("renders German /%s content without a translation notice", async (pageId, heading) => {
    renderContentPage("de", pageId);

    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "de");
    expect(screen.queryByText(/mithilfe von KI|AI assistance|à l’aide de l’IA|con ayuda de una IA|AI-hulp/)).not.toBeInTheDocument();
  });

  it("shows the German legal version when the German version link is used", async () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/agb?lang=de"]}>
          <SessionProvider><Routes>
            <Route path="/:pageId" element={<ContentPage />} />
          </Routes></SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Nutzungsbedingungen" })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "de");
    expect(screen.queryByText(/AI assistance/)).not.toBeInTheDocument();
  });

  it.each([
    ["en", "agb", "Terms of Use", "This text was translated with AI assistance. The German version is authoritative and has not been approved yet.", "Go to the German version"],
    ["en", "datenschutz", "Privacy Notice", "This text was translated with AI assistance. The German version is authoritative and has not been approved yet.", "Go to the German version"],
    ["en", "impressum", "Legal Notice", "This text was translated with AI assistance. The German version is authoritative and has not been approved yet.", "Go to the German version"],
    ["fr", "agb", "Conditions d'utilisation", "Ce texte a été traduit à l’aide de l’IA. La version allemande fait foi et n’est pas encore approuvée.", "Aller à la version allemande"],
    ["fr", "datenschutz", "Informations sur la protection des données", "Ce texte a été traduit à l’aide de l’IA. La version allemande fait foi et n’est pas encore approuvée.", "Aller à la version allemande"],
    ["fr", "impressum", "Mentions légales", "Ce texte a été traduit à l’aide de l’IA. La version allemande fait foi et n’est pas encore approuvée.", "Aller à la version allemande"],
    ["es", "agb", "Condiciones de uso", "Este texto se ha traducido con ayuda de una IA. La versión alemana es la versión de referencia y aún no está aprobada.", "Ir a la versión alemana"],
    ["es", "datenschutz", "Aviso de privacidad", "Este texto se ha traducido con ayuda de una IA. La versión alemana es la versión de referencia y aún no está aprobada.", "Ir a la versión alemana"],
    ["es", "impressum", "Aviso legal", "Este texto se ha traducido con ayuda de una IA. La versión alemana es la versión de referencia y aún no está aprobada.", "Ir a la versión alemana"],
    ["nl", "agb", "Gebruiksvoorwaarden", "Deze tekst is met AI-hulp vertaald. De Duitse versie is leidend en is nog niet goedgekeurd.", "Ga naar de Duitse versie"],
    ["nl", "datenschutz", "Privacyverklaring", "Deze tekst is met AI-hulp vertaald. De Duitse versie is leidend en is nog niet goedgekeurd.", "Ga naar de Duitse versie"],
    ["nl", "impressum", "Colofon", "Deze tekst is met AI-hulp vertaald. De Duitse versie is leidend en is nog niet goedgekeurd.", "Ga naar de Duitse versie"],
  ] satisfies Array<[Locale, string, string, string, string]>)(
    "marks %s /%s as an AI-assisted translation with a link to the German version",
    async (locale, pageId, heading, notice, link) => {
      renderContentPage(locale, pageId);

      expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
      expect(screen.getByRole("article")).toHaveAttribute("lang", locale);
      expect(screen.getByText(notice, { exact: false })).toHaveAttribute("lang", locale);
      expect(screen.getByRole("link", { name: link })).toHaveAttribute("href", `/${pageId}?lang=de`);
    },
  );

  it("returns to the selected language when the reader switches language on a German version link", async () => {
    window.localStorage.setItem("interview-creator-locale", "en");
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/agb?lang=de"]}>
          <Header />
          <SessionProvider><Routes>
            <Route path="/:pageId" element={<ContentPage />} />
          </Routes></SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Nutzungsbedingungen" })).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole("combobox"), "fr");

    expect(await screen.findByRole("heading", { level: 1, name: "Conditions d'utilisation" })).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "fr");
  });

  it("keeps unknown content routes on the localized not-found state", async () => {
    renderContentPage("en", "unknown");

    expect(
      await screen.findByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveAttribute("lang", "en");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1, name: "Page not found" }));
  });

  it("moves focus to content and restores the opening link when returning to the editor", async () => {
    window.localStorage.setItem("interview-creator-locale", "en");
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Link to="/hilfe">Open help</Link>
          <SessionProvider><Routes>
            <Route path="/" element={<h1>Editor</h1>} />
            <Route path="/:pageId" element={<ContentPage />} />
          </Routes></SessionProvider>
        </MemoryRouter>
      </LocaleProvider>,
    );

    const openingLink = screen.getByRole("link", { name: "Open help" });
    openingLink.focus();
    fireEvent.click(openingLink);
    const heading = await screen.findByRole("heading", { level: 1, name: "Help" });
    await waitFor(() => expect(document.activeElement).toBe(heading));

    fireEvent.click(screen.getByRole("link", { name: "Start" }));
    await waitFor(() => expect(document.activeElement).toBe(openingLink));
  });

  it("opens external content links safely in a new tab", async () => {
    renderContentPage("en", "unterstuetzung");
    const coffee = await screen.findByRole("link", { name: /Support TalkCreator through Buy Me a Coffee.*opens in a new tab/ });
    expect(coffee).toHaveAttribute("href", "https://www.buymeacoffee.com/Haake");
    expect(coffee).toHaveAttribute("target", "_blank");
    expect(coffee).toHaveAttribute("rel", "noopener noreferrer");
    expect(coffee.querySelector("svg")).toBeInTheDocument();
    const providerPrivacy = screen.getByRole("link", { name: /Buy Me a Coffee’s privacy policy/ });
    expect(providerPrivacy).toHaveAttribute("href", "https://buymeacoffee.com/privacy-policy");
    expect(providerPrivacy).toHaveAttribute("target", "_blank");
    expect(providerPrivacy).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("offers separate error and feature forms with the general contact address", async () => {
    renderContentPage("en", "unterstuetzung");

    const report = await screen.findByRole("link", { name: /Report an error/ });
    expect(report).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1",
    );
    expect(report).toHaveAttribute("target", "_blank");
    expect(report).toHaveAttribute("rel", "noopener noreferrer");

    const suggest = screen.getByRole("link", { name: /Suggest a feature/ });
    expect(suggest).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24",
    );
    expect(suggest).toHaveAttribute("target", "_blank");
    expect(suggest).toHaveAttribute("rel", "noopener noreferrer");

    const mail = screen.getByRole("link", { name: "apps@haak3.de" });
    expect(mail).toHaveAttribute("href", "mailto:apps@haak3.de");
    expect(mail).not.toHaveAttribute("target");
  });

  it("offers the same separate forms on the help page", async () => {
    renderContentPage("de", "hilfe");

    expect(
      await screen.findByRole("link", { name: /Fehler melden/ }),
    ).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1",
    );
    expect(screen.getByRole("link", { name: /Funktion vorschlagen/ })).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24",
    );
    expect(screen.getByRole("link", { name: "apps@haak3.de" })).toHaveAttribute(
      "href",
      "mailto:apps@haak3.de",
    );
  });
});
