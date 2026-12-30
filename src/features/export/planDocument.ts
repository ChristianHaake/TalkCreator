import type { InterviewState, Locale } from "../../domain/types";
import type { TranslationKey } from "../../i18n/de";

export type Translator = (key: TranslationKey, params?: Record<string, string | number>) => string;
export type DocumentParagraph = {
  role: "title" | "heading" | "question" | "body" | "note" | "source";
  text: string;
  href?: string;
};
export type PlanDocument = { title: string; locale: Locale; paragraphs: DocumentParagraph[] };

export function safeFilename(title: string) {
  return title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "talkcreator";
}

/** A literal-text snapshot shared by both downloads; no DOM, HTML or editor controls. */
export function buildPlanDocument(state: InterviewState, locale: Locale, t: Translator): PlanDocument {
  const title = state.title || t("preview.untitled");
  const paragraphs: DocumentParagraph[] = [{ role: "title", text: title }];
  const add = (role: DocumentParagraph["role"], text: string) => paragraphs.push({ role, text });
  if (state.partner) add("body", `${t("preview.partnerLabel")} ${state.partner}`);
  const total = Object.values(state.phases).flat().reduce((sum, item) => sum + (item.estimated_minutes ?? 0), 0);
  add("body", `${t("preview.totalTime")} ${t("preview.approx")} ${total} ${t("preview.minutes")}`);
  if (state.target_minutes !== undefined) add("body", `${t("budget.target")} ${state.target_minutes}`);

  if (state.checklist.length) {
    add("heading", t("preview.checklistTitle"));
    for (const item of state.checklist) add("body", `[${item.checked ? "x" : " "}] ${item.text}`);
  }
  for (const [phase, heading, prefix] of [
    ["intro", "preview.introTitle", "preview.introPrefix"],
    ["main", "preview.mainTitle", "preview.mainPrefix"],
    ["outro", "preview.outroTitle", "preview.outroPrefix"],
  ] as const) {
    if (!state.phases[phase].length) continue;
    add("heading", t(heading));
    state.phases[phase].forEach((item, index) => {
      const badges = [
        ...(item.is_backup ? [t("preview.badgeBackup")] : []),
        ...(item.estimated_minutes !== undefined ? [t("preview.badgeTime", { minutes: item.estimated_minutes })] : []),
      ];
      add("question", `${t(prefix)} ${index + 1}${badges.length ? ` (${badges.join(", ")})` : ""}`);
      add("body", item.text);
      if (item.notes) add("note", `${t("preview.notesLabel")} ${item.notes}`);
    });
  }
  if (state.sources.length) {
    add("heading", t("preview.sourcesTitle"));
    state.sources.forEach((source) => {
      add("body", source.title || t("preview.untitledSource"));
      if (!source.url) return;
      let href: string | undefined;
      try {
        const parsed = new URL(source.url);
        if (parsed.protocol === "https:") href = parsed.href;
      } catch { /* Invalid and non-HTTPS URLs remain visible literal text. */ }
      paragraphs.push({ role: "source", text: source.url, href });
    });
  }
  return { title, locale, paragraphs };
}
