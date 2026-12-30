import { test, expect, type Download } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { strFromU8, unzipSync } from "fflate";
import { openEditor, openExportMenu } from "./helpers";
import { exportFixture } from "../fixtures/exportProject";

async function bytes(download: Download) {
  const chunks: Buffer[] = [];
  for await (const chunk of await download.createReadStream()) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

for (const [locale, pdfLabel, docxLabel, heading] of [
  ["de", "PDF herunterladen", "Word herunterladen (DOCX)", "Hauptteil / Erarbeitung"],
  ["en", "Download PDF", "Download Word (DOCX)", "Main Part / Core"],
  ["fr", "Télécharger le PDF", "Télécharger Word (DOCX)", "Partie principale / Cœur"],
  ["es", "Descargar PDF", "Descargar Word (DOCX)", "Parte principal / Desarrollo"],
  ["nl", "PDF downloaden", "Word downloaden (DOCX)", "Hoofddeel / Kern"],
] as const) {
  test(`${locale}: direct PDF and editable DOCX preserve a multipage plan without opening print`, async ({ page, context }) => {
    await page.addInitScript(locale => {
      localStorage.setItem("interview-creator-locale", locale);
      window.print = () => { throw new Error("Native printing must not be used by document downloads"); };
    }, locale);
    // Isolate the existing hosting analytics; generation itself must not call any service.
    await page.route("https://static.cloudflareinsights.com/**", route => route.fulfill({ contentType: "application/javascript", body: "" }));
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const foreign: string[] = [];
    page.on("request", request => { if (!request.url().startsWith("http://127.0.0.1:43891") && !request.url().startsWith("blob:") && request.url() !== "https://static.cloudflareinsights.com/beacon.min.js") foreign.push(request.url()); });
    await openEditor(page);
    const fixture = exportFixture(locale);
    // Use the ordinary, validated project import path rather than injecting app state.
    await page.locator('input[type="file"]').setInputFiles({ name: "plan.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("dialog").locator("button").last().click();
    await expect(page.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", fixture.title);
    // Export must include the last keystroke while an editor remains open.
    await page.getByTestId("talk-canvas").locator("h1 button").click();
    await page.getByRole("textbox").first().fill(`${fixture.title} LAST_KEYSTROKE`);
    await openExportMenu(page);
    const pdfDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: pdfLabel, exact: true }).click();
    const pdfFile = await pdfDownload;
    expect(pdfFile.suggestedFilename()).toMatch(/last_keystroke\.pdf$/);
    const task = getDocument({ data: new Uint8Array(await bytes(pdfFile)), useSystemFonts: false });
    const pdf = await task.promise;
    expect(pdf.numPages).toBeGreaterThan(1);
    let pdfText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      pdfText += (await (await pdf.getPage(i)).getTextContent()).items.map(item => "str" in item ? item.str : "").join(" ") + " ";
    }
    await task.destroy();
    for (const marker of ["LAST_KEYSTROKE", "INTRO_START", "MAIN_END", "OUTRO_END", "INTRO_NOTES", "MAIN_NOTES", "Aufnahme geprüft", "Raum reservieren", "https://example.org/quelle?x=1&y=2", heading]) {
      expect(pdfText.replace(/\s/g, "")).toContain(marker.replace(/\s/g, ""));
    }
    await expect(page.locator('[data-creator-action-trigger="primary"]')).toBeFocused();
    await openExportMenu(page);
    const wordDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: docxLabel, exact: true }).click();
    const wordFile = await wordDownload;
    expect(wordFile.suggestedFilename()).toMatch(/last_keystroke\.docx$/);
    const zip = unzipSync(new Uint8Array(await bytes(wordFile)));
    const xml = strFromU8(zip["word/document.xml"]);
    for (const marker of ["LAST_KEYSTROKE", "INTRO_START", "MAIN_END", "OUTRO_END", "MAIN_NOTES", heading]) expect(xml).toContain(marker);
    expect(xml).toContain("w:keepNext");
    expect(xml).toContain("w:widowControl");
    await expect(page.locator('[data-creator-action-trigger="primary"]')).toBeFocused();
    await expect(page.getByRole("textbox").first()).toHaveValue(`${fixture.title} LAST_KEYSTROKE`);
    expect(context.pages()).toHaveLength(1);
    expect(errors).toEqual([]);
    expect(foreign).toEqual([]);
  });
}


test("PDF and DOCX generation work offline before either renderer has been used", async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
  await page.route("https://static.cloudflareinsights.com/**", route => route.fulfill({ contentType: "application/javascript", body: "" }));
  await openEditor(page);
  await expect(page.getByText("Lokal gespeichert", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(async () => {
    const urls = (await Promise.all((await caches.keys()).map(async key => (await (await caches.open(key)).keys()).map(request => request.url)))).flat();
    return urls.some(url => /\/assets\/pdf-[^/]+\.js/.test(url)) && urls.some(url => /\/assets\/docx-[^/]+\.js/.test(url));
  }), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 30_000 }).toBe(true);
  // Playwright routing can bypass Firefox's service-worker navigation while
  // offline. No routing is needed once the existing beacon has been isolated.
  await page.unroute("https://static.cloudflareinsights.com/**");
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByTestId("talk-canvas")).toBeVisible();
    await openExportMenu(page);
    const pdfDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF herunterladen", exact: true }).click();
    expect((await bytes(await pdfDownload)).subarray(0, 4).toString()).toBe("%PDF");
    await openExportMenu(page);
    const docxDownload = page.waitForEvent("download");
    await page.getByRole("button", { name: "Word herunterladen (DOCX)", exact: true }).click();
    expect(unzipSync(new Uint8Array(await bytes(await docxDownload)))["word/document.xml"]).toBeDefined();
  } finally { await context.setOffline(false); }
});

test("unsupported PDF characters show a DOCX alternative without losing text", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
  await openEditor(page);
  const title = "Gespräch 王 🙂";
  await page.getByTestId("talk-canvas").locator("h1 button").click();
  await page.getByRole("textbox").first().fill(title);
  const downloads: Download[] = [];
  page.on("download", download => downloads.push(download));
  await openExportMenu(page);
  await page.getByRole("button", { name: "PDF herunterladen", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Word (DOCX)");
  expect(downloads).toHaveLength(0);
  await expect(page.getByRole("textbox").first()).toHaveValue(title);
  await openExportMenu(page);
  const word = page.waitForEvent("download");
  await page.getByRole("button", { name: "Word herunterladen (DOCX)", exact: true }).click();
  const zip = unzipSync(new Uint8Array(await bytes(await word)));
  expect(strFromU8(zip["word/document.xml"])).toContain(title);
});
