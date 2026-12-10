import pdfMake from "pdfmake/build/pdfmake";
import fonts from "pdfmake/build/vfs_fonts";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import type { PlanDocument } from "./planDocument";
import coverage from "./pdfFontCoverage.json";

// Font data ships in the same-origin, precached bundle; exports never fetch a font.
pdfMake.addVirtualFileSystem(fonts);
pdfMake.addFonts({ Roboto: {
  normal: "Roboto-Regular.ttf", bold: "Roboto-Medium.ttf",
  italics: "Roboto-Italic.ttf", bolditalics: "Roboto-MediumItalic.ttf",
} });

const supportedCharacters = Object.fromEntries(Object.entries(coverage).map(([name, { ranges }]) => [
  name, new Set(ranges.flatMap(([from, to]) => Array.from({ length: to - from + 1 }, (_, index) => from + index))),
]));

export function assertPdfCharacters(document: PlanDocument) {
  for (const paragraph of document.paragraphs) {
    const bold = ["title", "heading", "question"].includes(paragraph.role);
    const characters = supportedCharacters[bold ? "Roboto-Medium.ttf" : "Roboto-Regular.ttf"];
    for (const character of paragraph.text) {
      if (character === "\n" || character === "\r" || character === "\t") continue;
      const point = character.codePointAt(0)!;
      if (point < 0x20 || point === 0x7f || !characters.has(point)) {
        throw Object.assign(new Error("PDF font does not cover this character"), { code: "unsupported-pdf-characters" });
      }
    }
  }
}

export function pdfDefinition(document: PlanDocument): TDocumentDefinitions {
  return {
    pageSize: "A4",
    pageMargins: [48, 48, 48, 48],
    language: document.locale,
    info: { title: document.title, author: "", creator: "TalkCreator" },
    defaultStyle: { font: "Roboto", fontSize: 11, lineHeight: 1.25, color: "#24211e" },
    content: document.paragraphs.map(({ role, text, href }) => ({
      text,
      style: role,
      ...(href ? { link: href, decoration: "underline" as const } : {}),
      ...(["heading", "question"].includes(role) ? { headlineLevel: 1 } : {}),
    })),
    styles: {
      title: { fontSize: 22, bold: true, margin: [0, 0, 0, 18] },
      heading: { fontSize: 15, bold: true, margin: [0, 18, 0, 8], color: "#8d3907" },
      question: { fontSize: 11, bold: true, margin: [0, 10, 0, 5] },
      body: { margin: [0, 0, 0, 7] },
      note: { margin: [12, 0, 0, 9], color: "#514940" },
      source: { margin: [0, 0, 0, 9] },
    },
    // Long question text may span pages; never force an arbitrarily large block
    // onto one page. Only move a heading when it would be the last node there.
    pageBreakBefore: (node, query) => !!node.headlineLevel && query.getFollowingNodesOnPage().length === 0,
    footer: (page, count) => ({ text: `${page} / ${count}`, alignment: "right", margin: [48, 16, 48, 0], fontSize: 9 }),
  };
}

export async function exportPdf(document: PlanDocument): Promise<Blob> {
  assertPdfCharacters(document);
  return pdfMake.createPdf(pdfDefinition(document)).getBlob();
}
