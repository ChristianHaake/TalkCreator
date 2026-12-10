// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { strFromU8, unzipSync } from "fflate";
import { exportFixture } from "../../../tests/fixtures/exportProject";
import { de, type TranslationKey } from "../../i18n/de";
import { en } from "../../i18n/en";
import { fr } from "../../i18n/fr";
import { es } from "../../i18n/es";
import { nl } from "../../i18n/nl";
import { buildPlanDocument, safeFilename } from "./planDocument";
import { exportPdf } from "./pdf";
import { exportDocx } from "./docx";

const dictionaries = { de, en, fr, es, nl };
const compact = (value: string) => value.replace(/\s/g, "");


const markers = ["INTRO_START", "INTRO_NOTES", "MAIN_START", "MAIN_END", "MAIN_NOTES", "OUTRO_END", "Letzte Notiz", "Aufnahme geprüft", "Raum reservieren", "https://example.org/quelle?x=1&y=2", "javascript:alert(1)"];

describe("direct document downloads", () => {
  it.each(["de", "en", "fr", "es", "nl"] as const)("creates selectable multipage PDF and editable DOCX containing every plan field in %s", async locale => {
    const dictionary = dictionaries[locale];
    const t = (key: TranslationKey, params?: Record<string, string | number>) => Object.entries(params ?? {}).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), dictionary[key]);
    const model = buildPlanDocument(exportFixture(locale), locale, t);
    expect(model.paragraphs.find(p => p.text === "javascript:alert(1)")?.href).toBeUndefined();
    expect(model.paragraphs.map(p => p.text).join("\n")).toContain("[x] Aufnahme geprüft");
    expect(model.paragraphs.map(p => p.text).join("\n")).toContain("[ ] Raum reservieren");
    expect(model.paragraphs.map(p => p.text).join("\n")).toContain(`${dictionary["budget.target"]} 17`);
    const loadingTask = getDocument({ data: new Uint8Array(await (await exportPdf(model)).arrayBuffer()), useSystemFonts: false });
    const pdf = await loadingTask.promise;
    expect(pdf.numPages).toBeGreaterThan(1);
    let text = "";
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      for (const item of content.items) {
        if (!("str" in item)) continue;
        // Page-number footers are outside the plan body and interrupt a
        // paragraph that spans pages in raw PDF extraction order.
        if (item.transform[5] >= 40) text += item.str + " ";
        expect(item.transform[4]).toBeGreaterThanOrEqual(46);
        expect(item.transform[4] + item.width).toBeLessThanOrEqual(viewport.width - 46);
      }
    }
    for (const value of [...markers, model.title, t("preview.mainTitle"), t("preview.badgeBackup"), t("preview.notesLabel"), t("preview.badgeTime", { minutes: 1 })]) expect(compact(text)).toContain(compact(value));
    for (const paragraph of model.paragraphs) expect(compact(text)).toContain(compact(paragraph.text));
    expect(compact(text).indexOf("MAIN_END")).toBeLessThan(compact(text).indexOf("OUTRO_END"));
    await loadingTask.destroy();

    const zip = unzipSync(new Uint8Array(await (await exportDocx(model)).arrayBuffer()));
    const xml = strFromU8(zip["word/document.xml"]);
    for (const value of markers) expect(xml.replaceAll("&amp;", "&")).toContain(value);
    const documentText = xml.replace(/<[^>]+>/g, " ").replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&apos;", "'");
    for (const paragraph of model.paragraphs) expect(compact(documentText)).toContain(compact(paragraph.text));
    expect(xml).toContain("&lt;Plan&gt; &amp; Team");
    expect(xml).toContain("w:keepNext");
    expect(xml).toContain("w:widowControl");
    expect(xml).toContain('w:w="11906"');
    const relationships = strFromU8(zip["word/_rels/document.xml.rels"]);
    expect(relationships).toContain("https://example.org/quelle?x=1&amp;y=2");
    expect(relationships).not.toContain("javascript:");
    expect(strFromU8(zip["word/styles.xml"])).toContain(`w:val="${locale}"`);
  }, 30_000);

  it("keeps Unicode filenames and supplies a name for an empty title", () => {
    expect(safeFilename("Änderung für Zoë / 2026")).toBe("änderung_für_zoë_2026");
    expect(safeFilename("!!!")).toBe("talkcreator");
  });
});
