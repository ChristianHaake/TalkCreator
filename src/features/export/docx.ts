import { Document, ExternalHyperlink, Footer, HeadingLevel, PageNumber, Packer, Paragraph, TextRun } from "docx";
import type { PlanDocument } from "./planDocument";

export async function exportDocx(document: PlanDocument): Promise<Blob> {
  const children = document.paragraphs.map(({ role, text, href }) => new Paragraph({
    heading: role === "title" ? HeadingLevel.TITLE : role === "heading" ? HeadingLevel.HEADING_1 : role === "question" ? HeadingLevel.HEADING_2 : undefined,
    // Headings stay with the next paragraph. Body text remains splittable even
    // for the maximum-size fields, with Word's widow/orphan control enabled.
    keepNext: ["title", "heading", "question"].includes(role),
    widowControl: true,
    spacing: { before: role === "heading" ? 260 : role === "question" ? 140 : 0, after: 120, line: 280 },
    indent: role === "note" ? { left: 240 } : undefined,
    children: href
      ? [new ExternalHyperlink({ link: href, children: [new TextRun({ text, style: "Hyperlink" })] })]
      : text.replace(/\r\n?/g, "\n").split("\n").map((line, index) => new TextRun({ text: line, break: index ? 1 : undefined })),
  }));
  return Packer.toBlob(new Document({
    title: document.title,
    creator: "TalkCreator",
    styles: {
      default: {
        document: { run: { font: "Arial", size: 22, language: { value: document.locale } } },
        title: { run: { size: 44, bold: true }, paragraph: { keepNext: true } },
        heading1: { run: { size: 30, bold: true, color: "8D3907" }, paragraph: { keepNext: true } },
        heading2: { run: { size: 22, bold: true }, paragraph: { keepNext: true } },
      },
    },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 960, right: 960, bottom: 960, left: 960 } } },
      footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES] })], alignment: "right" })] }) },
      children,
    }],
  }));
}
