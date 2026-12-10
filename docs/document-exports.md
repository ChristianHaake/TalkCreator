# Direct PDF and Word downloads

The Export menu downloads Markdown, PDF and Word (`.docx`) directly. The former
browser-print action and its `beforeprint` editor hook are removed. A PDF
contains selectable text, rather than a screenshot of the editor. DOCX remains
editable in Word and compatible word processors. JSON remains the editable
TalkCreator project format; PDF/DOCX cannot be imported as projects.

Both renderers consume the same literal-text snapshot of the current project:
title, participants, target and calculated duration, checklist completion,
all three question phases, question order, optional flags, durations, notes,
and source titles/URLs. The last keystroke is included even while a field is
open. No editor buttons, badges unrelated to the plan, HTML or script execution
enter the files. Only HTTPS source destinations become clickable; other URLs
remain visible text.

PDF uses `pdfmake` 0.3.16 with embedded Roboto font data; DOCX uses `docx` 9.16.2.
The generation code loads lazily. All chunks and font data are served from the
app's origin and included in the existing PWA precache; no service, font CDN
or print dialog is involved. Generation failures show a localized retryable
error and never change the project. Concurrent duplicate exports are blocked.

The five interface languages supply the document headings and download labels;
user-written text is preserved literally. A4 pages have approximately 17 mm
margins. PDF wraps long words and text across pages and avoids solitary section
headings. DOCX uses semantic headings, keep-with-next and widow/orphan control;
body paragraphs remain splittable for long fields. Word calculates final
pagination using the available fonts, so its page count can differ from PDF.

## Verification

- `npm test`: PDF text extraction and page-bound checks on a multi-page fixture,
  DOCX ZIP/XML inspection, complete plan fields and all five languages; unsafe
  URL handling, Unicode filenames, duplicate requests and failure/retry behavior.
- `npx playwright test tests/e2e/document-downloads.spec.ts`: actual PDF/DOCX
  downloads via the ordinary project importer and export menu, selectable text,
  multi-page PDF, DOCX content, latest edits, restored focus, no popup/print call
  and no export-service or font requests (the existing hosting analytics are
  isolated in this test). First-use PDF/DOCX generation also runs after a
  fully offline reload from the PWA precache. Runs in Chromium, Firefox and WebKit.
- Existing action-bar, workflow and layout tests retain coverage of project
  saving, import, editing, reordering and mobile preview.

Earlier dated print/PDF evidence in the release records describes the former
browser-print implementation. Physical-printer acceptance is not a gate for
these direct file downloads.

Font and library license texts are distributed under `public/licenses/`.

## Library references

- [pdfmake browser methods](https://pdfmake.github.io/docs/0.3/getting-started/client-side/methods/)
- [pdfmake page dimensions and page-break rules](https://pdfmake.github.io/docs/0.3/document-definition-object/page/)
- [docx Packer / browser Blob output](https://docx.js.org/api/classes/index.Packer.html)
- [docx paragraph pagination](https://docx.js.org/api/types/index.IParagraphPropertiesOptionsBase.html)

## Acceptance and inspected artifacts — 2026-12-10

The operator explicitly confirmed real-device, screenreader, actual zoom,
all five language versions and the legal texts on this date. Approval status
labels were updated without changing the substantive legal wording; the AI
translation notices and links to the authoritative German original remain.

A three-page German fixture with accented characters, literal angle brackets,
all phases, checklist states, optional questions, long multiline text, long
unbroken words, notes and sources was generated as PDF and DOCX. The DOCX was
rendered by LibreOffice to PDF for a separate visual check; both first-page
layouts were inspected. Both files contained the final-page/source markers.
The canonical PDF's extracted text stayed inside the page margins. Word uses
the recipient's installed fonts and may paginate differently.

## Glyph preflight and test XML parsing

Unsupported PDF characters abort generation with localized feedback and a DOCX
alternative rather than silently becoming missing glyphs. `pdfFontCoverage.json`
contains compact cmap ranges and SHA-256 hashes for the exact Roboto normal/bold
VFS files. After updating pdfmake, regenerate with
`node scripts/generate-pdf-font-coverage.mjs`. Unit tests independently parse the
VFS font bytes with Fontkit and require matching hashes and complete glyph sets.
Fontkit is development-only; browser preflight uses Sets built from the small
generated ranges, preserving the existing same-origin precached PDF chunk.

Document tests parse DOCX XML with JSDOM in XML mode, preserving literal
entity-looking text without a manual entity-decoding chain. CJK/emoji remain
unchanged in the DOCX alternative.
