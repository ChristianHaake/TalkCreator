import { openContentRoute, openEditor, openExportMenu, openProjectMenu } from "./helpers";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("interview-creator-locale")) {
      localStorage.setItem("interview-creator-locale", "de");
    }
  });
});

test("edits a plan, restores it, switches language, and exports JSON", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox", { name: "Projekttitel" }).fill("Gespräch über Energie");
  await page.getByRole("button", { name: "Fertig" }).first().click();
  await expect(page.getByText("Gespräch über Energie")).toBeVisible();
  await expect(page.getByText("Lokal gespeichert")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Gespräch über Energie")).toBeVisible();
  await page.getByRole("combobox").selectOption("en");
  await expect(page.getByText("Gespräch über Energie")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  const downloadPromise = page.waitForEvent("download");
  await openProjectMenu(page);
  await page.getByRole("button", { name: "Save" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const project = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(project.title).toBe("Gespräch über Energie");
  expect(project.schemaVersion).toBe(1);
});

const languageCases = [
  { locale: "de", saved: "Lokal gespeichert", save: "Speichern", markdown: "Export (MD)", template: "Neu aus Vorlage", templateTitle: "Neues Projekt aus Vorlage", invalid: "Die Datei enthält kein gültiges JSON.", notice: undefined, germanLink: undefined },
  { locale: "en", saved: "Saved locally", save: "Save", markdown: "Export (MD)", template: "New from template", templateTitle: "New project from template", invalid: "The file does not contain valid JSON.", notice: "This text was translated with AI assistance. The German version is authoritative and has not been approved yet.", germanLink: "Go to the German version" },
  { locale: "fr", saved: "Enregistré localement", save: "Enregistrer", markdown: "Exporter (MD)", template: "Nouveau depuis un modèle", templateTitle: "Nouveau projet depuis un modèle", invalid: "Le fichier ne contient pas de JSON valide.", notice: "Ce texte a été traduit à l’aide de l’IA. La version allemande fait foi et n’est pas encore approuvée.", germanLink: "Aller à la version allemande" },
  { locale: "es", saved: "Guardado localmente", save: "Guardar", markdown: "Exportar (MD)", template: "Nuevo desde plantilla", templateTitle: "Nuevo proyecto desde plantilla", invalid: "El archivo no contiene JSON válido.", notice: "Este texto se ha traducido con ayuda de una IA. La versión alemana es la versión de referencia y aún no está aprobada.", germanLink: "Ir a la versión alemana" },
  { locale: "nl", saved: "Lokaal opgeslagen", save: "Opslaan", markdown: "Exporteren (MD)", template: "Nieuw uit sjabloon", templateTitle: "Nieuw project uit sjabloon", invalid: "Het bestand bevat geen geldige JSON.", notice: "Deze tekst is met AI-hulp vertaald. De Duitse versie is leidend en is nog niet goedgekeurd.", germanLink: "Ga naar de Duitse versie" },
] as const;

for (const language of languageCases) {
  test(`${language.locale} keeps the plan and localizes workflow and legal routes`, async ({ page }) => {
    await openEditor(page);
    await expect(page.getByTestId("talk-canvas")).toBeVisible();
    await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
    await page.getByRole("textbox", { name: "Projekttitel" }).fill("Sprachtest");
    await page.getByRole("button", { name: "Fertig" }).first().click();
    await page.getByRole("combobox").selectOption(language.locale);
    await expect(page.locator("html")).toHaveAttribute("lang", language.locale);
    await expect(page.getByText(language.saved)).toBeVisible();
    await openProjectMenu(page);
    await expect(page.getByRole("button", { name: language.save, exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await openExportMenu(page);
    await expect(page.getByRole("button", { name: language.markdown, exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: language.template }).click();
    await expect(page.getByRole("dialog", { name: language.templateTitle })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    const downloadPromise = page.waitForEvent("download");
    await openProjectMenu(page);
    await page.getByRole("button", { name: language.save, exact: true }).click();
    const download = await downloadPromise;
    const chunks: Buffer[] = [];
    for await (const chunk of await download.createReadStream()) chunks.push(Buffer.from(chunk));
    expect(JSON.parse(Buffer.concat(chunks).toString("utf8")).title).toBe("Sprachtest");
    const markdownPromise = page.waitForEvent("download");
    await openExportMenu(page);
    await page.getByRole("button", { name: language.markdown, exact: true }).click();
    const markdown = await markdownPromise;
    expect(markdown.suggestedFilename()).toMatch(/\.md$/);

    await page.locator('input[type="file"]').setInputFiles({
      name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{bad json"),
    });
    await expect(page.getByRole("alert")).toContainText(language.invalid);
    await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Sprachtest");

    for (const route of ["hilfe", "beispiele", "unterstuetzung"]) {
      await openContentRoute(page, route);
      await expect(page.locator("article[lang]")).toHaveAttribute("lang", language.locale);
      await expect(page.locator("article[lang] h1")).toBeVisible();
    }
    for (const route of ["agb", "datenschutz", "impressum"]) {
      await page.goto(`/${route}`);
      await expect(page.getByRole("article")).toHaveAttribute("lang", language.locale);
      await expect(page.locator("article h1")).toBeVisible();
      if (language.locale !== "de") {
        await expect(page.getByText(language.notice!, { exact: false })).toHaveAttribute("lang", language.locale);
        await expect(page.getByRole("link", { name: language.germanLink! })).toHaveAttribute("href", `/${route}?lang=de`);
      }
    }
    await openEditor(page);
    await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Sprachtest");
  });
}

test("mobile preview keeps content and does not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox", { name: "Projekttitel" }).fill("Vorschau Test");
  await page.getByRole("button", { name: "Fertig" }).first().click();
  await page.getByRole("button", { name: "Vorschau", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Vorschau", exact: true })).toBeFocused();
  await expect(page.getByRole("article", { name: "Live Vorschau" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Live Vorschau" })).toContainText("Vorschau Test");
  await expect(page.getByTestId("talk-canvas")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Bearbeiten" }).click();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
});

for (const width of [360, 390, 768, 1440]) {
  test(`workspace fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openEditor(page);
    await expect(page.getByTestId("talk-canvas")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("invalid import preserves work and valid import requires confirmation", async ({ page }) => {
  await openEditor(page);
  const title = page.getByTestId("talk-canvas").locator("h1").first();
  await expect(title).toBeVisible();
  const original = await title.textContent();

  await page.locator('input[type="file"]').setInputFiles({
    name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{bad json"),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(title).toHaveText(original ?? "");

  const downloadPromise = page.waitForEvent("download");
  await openProjectMenu(page);
  await page.getByRole("button", { name: "Speichern" }).click();
  const stream = await (await downloadPromise).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const project = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  project.title = "Importierter Plan";
  await page.locator('input[type="file"]').setInputFiles({
    name: "project.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(title).toHaveText(original ?? "");
  await page.getByRole("button", { name: "Projekt importieren" }).click();
  await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Importierter Plan");
});

test("schema-v1 project keeps all planning fields through import, autosave, and exports", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  const initialDownload = page.waitForEvent("download");
  await openProjectMenu(page);
  await page.getByRole("button", { name: "Speichern" }).click();
  const initialChunks: Buffer[] = [];
  for await (const chunk of await (await initialDownload).createReadStream()) initialChunks.push(Buffer.from(chunk));
  const project = JSON.parse(Buffer.concat(initialChunks).toString("utf8"));
  project.title = "Vollständiger Plan";
  project.partner = "Gesprächspartner";
  project.target_minutes = 15;
  project.phases = {
    intro: [{ id: "intro-1", text: "Einstiegsfrage", notes: "Einstiegsnotiz", estimated_minutes: 3, is_backup: false }],
    main: [{ id: "main-1", text: "Kernfrage", notes: "Kernnotiz", estimated_minutes: 7, is_backup: true }],
    outro: [{ id: "outro-1", text: "Abschlussfrage", notes: "Abschlussnotiz", estimated_minutes: 2, is_backup: false }],
  };
  project.checklist = [
    { id: "check-1", text: "Erledigte Aufgabe", checked: true },
    { id: "check-2", text: "Offene Aufgabe", checked: false },
  ];
  project.sources = [{ id: "source-1", title: "Quellenbeleg", url: "https://example.org/source" }];

  await page.locator('input[type="file"]').setInputFiles({
    name: "project.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.getByRole("button", { name: "Projekt importieren" }).click();
  await expect(page.getByText("Lokal gespeichert")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Vollständiger Plan");

  const jsonDownload = page.waitForEvent("download");
  await openProjectMenu(page);
  await page.getByRole("button", { name: "Speichern" }).click();
  const jsonChunks: Buffer[] = [];
  for await (const chunk of await (await jsonDownload).createReadStream()) jsonChunks.push(Buffer.from(chunk));
  const restored = JSON.parse(Buffer.concat(jsonChunks).toString("utf8"));
  expect(restored.schemaVersion).toBe(1);
  expect(restored.partner).toBe(project.partner);
  expect(restored.target_minutes).toBe(project.target_minutes);
  expect(restored.phases).toEqual(project.phases);
  expect(restored.checklist).toEqual(project.checklist);
  expect(restored.sources).toEqual(project.sources);
  expect(restored.total_estimated_time).toBe(12);

  const markdownDownload = page.waitForEvent("download");
  await openExportMenu(page);
  await page.getByRole("button", { name: "Export (MD)" }).click();
  const markdownChunks: Buffer[] = [];
  for await (const chunk of await (await markdownDownload).createReadStream()) markdownChunks.push(Buffer.from(chunk));
  const markdown = Buffer.concat(markdownChunks).toString("utf8");
  for (const text of ["Vollständiger Plan", "Gesprächspartner", "Einstiegsfrage", "Kernfrage", "Abschlussfrage", "Kernnotiz", "[Quellenbeleg](<https://example.org/source>)", "- [x] Erledigte Aufgabe", "- [ ] Offene Aufgabe", "**Zielzeit (Min):** 15"]) {
    expect(markdown).toContain(text);
  }
});

test("corrupt saved data can be downloaded and explicitly replaced", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-session", "{broken"));
  await page.goto("/");
  await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sicherung herunterladen" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("talkcreator-recovery.json");
  await page.getByRole("button", { name: "Neue Sitzung starten" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Neue Sitzung starten" }).last().click();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
});

test("print layout contains the document", async ({ page, browserName }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.evaluate(() => {
    const win = window as unknown as { __printCalls?: number; print: () => void };
    win.__printCalls = 0;
    win.print = () => {
      win.__printCalls = (win.__printCalls ?? 0) + 1;
    };
  });
  await openExportMenu(page);
  await page.getByRole("button", { name: "Drucken / PDF" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __printCalls?: number }).__printCalls ?? 0)).toBe(1);

  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await expect(page.locator('[data-creator-action-trigger="primary"]')).toBeHidden();
  if (browserName === "chromium") {
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.byteLength).toBeGreaterThan(1000);
  }
});

test("direct content routes retain the plan", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox", { name: "Projekttitel" }).fill("Plan vor Seitenwechsel");
  await page.getByRole("button", { name: "Fertig" }).first().click();
  await page.locator("header [data-creator-menu-trigger]").click();
  await page.locator("header nav").getByRole("link", { name: "Hilfe", exact: true }).click();
  await page.getByRole("link", { name: "Zurück zum Editor" }).click();
  await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Plan vor Seitenwechsel");
  for (const route of ["hilfe", "beispiele", "ueber", "unterstuetzung", "agb", "datenschutz", "impressum"]) {
    await page.goto(`/${route}`);
    await expect(page.locator("article h1")).toBeVisible();
  }
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
});

test("the contact page keeps the plan and offers safe profile links", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox", { name: "Projekttitel" }).fill("Plan vor dem Kontakt");
  await page.getByRole("button", { name: "Fertig" }).first().click();

  await page.locator("header [data-creator-menu-trigger]").click();
  await page.locator("header nav").getByRole("link", { name: "Kontakt", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kontakt" })).toBeVisible();

  await page.getByRole("link", { name: "Zurück zum Editor" }).click();
  await expect(page.getByTestId("talk-canvas").locator("h1").first()).toHaveAttribute("aria-label", "Plan vor dem Kontakt");

  await page.goto("/kontakt");
  const mail = page.getByRole("link", { name: "apps@haak3.de" });
  await expect(mail).toHaveAttribute("href", "mailto:apps@haak3.de");

  for (const [name, href] of [
    ["LinkedIn", "https://www.linkedin.com/in/christianhaake/"],
    ["Instagram", "https://www.instagram.com/_haake/"],
    ["Threads", "https://www.threads.com/@_haake"],
  ]) {
    const profile = page.getByRole("link", { name: new RegExp(name) });
    await expect(profile).toHaveAttribute("href", href);
    await expect(profile).toHaveAttribute("target", "_blank");
    await expect(profile).toHaveAttribute("rel", "noopener noreferrer");
    const box = await profile.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("help and support offer separate error and feature forms", async ({ page }) => {
  for (const route of ["hilfe", "unterstuetzung"]) {
    await page.goto(`/${route}`);
    const report = page.getByRole("link", { name: /Fehler melden/ });
    await expect(report).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1",
    );
    await expect(report).toHaveAttribute("target", "_blank");
    await expect(report).toHaveAttribute("rel", "noopener noreferrer");

    const suggest = page.getByRole("link", { name: /Funktion vorschlagen/ });
    await expect(suggest).toHaveAttribute(
      "href",
      "https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24",
    );
    await expect(suggest).toHaveAttribute("target", "_blank");
    await expect(suggest).toHaveAttribute("rel", "noopener noreferrer");

    await expect(page.getByRole("link", { name: "apps@haak3.de" })).toHaveAttribute(
      "href",
      "mailto:apps@haak3.de",
    );
  }
});
