import pdfMake from "pdfmake/build/pdfmake";
import fonts from "pdfmake/build/vfs_fonts";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import type { PlanDocument } from "./planDocument";

// Font data ships in the same-origin, precached bundle; exports never fetch a font.
pdfMake.addVirtualFileSystem(fonts);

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
  return pdfMake.createPdf(pdfDefinition(document)).getBlob();
}
