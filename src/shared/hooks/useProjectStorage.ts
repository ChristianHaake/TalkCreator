import { MAX_PROJECT_FILE_BYTES, parseProjectJson, PROJECT_SCHEMA_VERSION } from "../../domain/projectSchema";
import type { InterviewState } from "../../domain/types";
import { useTranslation } from "../../i18n";
import { useRef, useState } from "react";
import { buildPlanDocument, safeFilename } from "../../features/export/planDocument";

function downloadTextFile(contents: string, filename: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const downloadAnchorNode = document.createElement("a");
  downloadAnchorNode.href = url;
  downloadAnchorNode.download = filename;
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
  URL.revokeObjectURL(url);
}

// Character references stay literal text in Markdown, including HTML-looking
// input. Escape before inserting generated headings, lists, and links.
function markdownText(value: string) {
  return value.replace(/[&<>"'\\`*_[\]{}()#+.!|~:=-]/g, (character) => `&#${character.codePointAt(0)};`)
    .replace(/^[ \t]+/gm, (indent) => indent.replace(/ /g, "&#32;").replace(/\t/g, "&#9;"));
}

function inlineText(value: string) {
  return markdownText(value.replace(/[\r\n]+/g, " "));
}

function bodyText(value: string) {
  return markdownText(value).replace(/\r\n?|\n/g, "  \n");
}

function markdownSourceUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.href.replace(/[()<>]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
      .replace(/&/g, "&amp;");
  } catch {
    return null;
  }
}

export function useProjectStorage(state: InterviewState | null, setState: (state: InterviewState) => void) {
  const { t, locale } = useTranslation();
  const [pendingImport, setPendingImport] = useState<InterviewState | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const importSelectionRef = useRef(0);
  const exportLock = useRef(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportErrorKey, setExportErrorKey] = useState<"export.failed" | "export.unsupportedCharacters" | null>(null);
  const exportError = exportErrorKey ? t(exportErrorKey) : null;

  async function handleExportDocument(format: "pdf" | "docx") {
    if (!state || exportLock.current) return;
    exportLock.current = true;
    setExportBusy(true);
    setExportErrorKey(null);
    const document = buildPlanDocument(state, locale, t);
    try {
      const blob = format === "pdf"
        ? await (await import("../../features/export/pdf")).exportPdf(document)
        : await (await import("../../features/export/docx")).exportDocx(document);
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement("a");
      anchor.href = url;
      anchor.download = `${safeFilename(document.title)}.${format}`;
      window.document.body.append(anchor);
      anchor.click();
      anchor.remove();
      // Give browsers time to start consuming the Blob before releasing it.
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      setExportErrorKey(error instanceof Error && "code" in error && error.code === "unsupported-pdf-characters"
        ? "export.unsupportedCharacters" : "export.failed");
    } finally {
      exportLock.current = false;
      setExportBusy(false);
    }
  }

  function handleDownload() {
    if (!state) return;

    const totalTime = [
      ...(state.phases?.intro || []),
      ...(state.phases?.main || []),
      ...(state.phases?.outro || [])
    ].reduce((acc, q) => acc + (q.estimated_minutes || 0), 0);
    
    const exportData = {
      ...state,
      schemaVersion: PROJECT_SCHEMA_VERSION,
      total_estimated_time: totalTime,
      updated_at: new Date().toISOString()
    };

    downloadTextFile(
      JSON.stringify(exportData, null, 2),
      `${safeFilename(state.title)}.json`,
      "application/json;charset=utf-8",
    );
  }

  function handleExportMarkdown() {
    if (!state) return;

    let md = `# ${inlineText(state.title || t("preview.untitled"))}\n\n`;
    if (state.partner) md += `**${t("preview.partnerLabel")}** ${inlineText(state.partner)}\n\n`;

    const totalTime = [
      ...(state.phases?.intro || []),
      ...(state.phases?.main || []),
      ...(state.phases?.outro || [])
    ].reduce((acc, q) => acc + (q.estimated_minutes || 0), 0);
    
    if (totalTime > 0) md += `**${t("preview.totalTime")}** ${t("preview.approx")} ${totalTime} ${t("preview.minutes")}\n\n`;

    if (state.target_minutes) md += `**${t("budget.target")}** ${state.target_minutes}\n\n`;

    if (state.checklist && state.checklist.length > 0) {
      md += `## ${t("preview.checklistTitle")}\n`;
      state.checklist.forEach(c => {
        md += `- [${c.checked ? "x" : " "}] ${inlineText(c.text)}\n`;
      });
      md += `\n`;
    }

    const phases = [
      { title: t("preview.introTitle"), prefix: t("preview.introPrefix"), data: state.phases?.intro || [] },
      { title: t("preview.mainTitle"), prefix: t("preview.mainPrefix"), data: state.phases?.main || [] },
      { title: t("preview.outroTitle"), prefix: t("preview.outroPrefix"), data: state.phases?.outro || [] }
    ];

    phases.forEach(phase => {
      if (phase.data.length > 0) {
        md += `## ${phase.title}\n`;
        phase.data.forEach((q, i) => {
          md += `### ${phase.prefix} ${i + 1}`;
          const badges = [];
          if (q.is_backup) badges.push(t("preview.badgeBackup"));
          if (q.estimated_minutes) badges.push(t("preview.badgeTime", { minutes: q.estimated_minutes }));
          if (badges.length > 0) md += ` (${badges.join(', ')})`;
          md += `\n\n${bodyText(q.text)}\n\n`;
          if (q.notes) {
            md += `> ${bodyText(q.notes).split('\n').join('\n> ')}\n`;
          }
          md += `\n`;
        });
      }
    });

    if (state.sources && state.sources.length > 0) {
      md += `## ${t("preview.sourcesTitle")}\n`;
      state.sources.forEach(s => {
        const title = inlineText(s.title || t("preview.untitledSource"));
        const url = markdownSourceUrl(s.url);
        if (url) md += `- [${title}](<${url}>)\n`;
        else md += `- ${title}${s.url ? ` — ${inlineText(s.url)}` : ""}\n`;
      });
    }

    downloadTextFile(md, `${safeFilename(state.title)}.md`, "text/markdown;charset=utf-8");
  }

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const selection = importSelectionRef.current + 1;
    importSelectionRef.current = selection;
    setImportError(null);
    if (file.size > MAX_PROJECT_FILE_BYTES) {
      setImportError(t("storage.fileTooLarge"));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (selection !== importSelectionRef.current) return;
      const content = typeof e.target?.result === "string" ? e.target.result : "";
      const result = parseProjectJson(content);
      if (result.ok) {
        setPendingImport(result.state);
      } else if (result.reason === "invalid-json") {
        setImportError(t("storage.invalidJson"));
      } else if (result.reason === "future-version") {
        setImportError(t("storage.unsupportedVersion"));
      } else if (result.reason === "invalid-schema-version") {
        setImportError(t("storage.invalidVersion"));
      } else {
        setImportError(t("storage.invalidFormat"));
      }
    };
    reader.onerror = () => {
      if (selection === importSelectionRef.current) {
        setImportError(t("storage.readError"));
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  }

  function confirmImport() {
    if (!pendingImport) return;
    setState(pendingImport);
    setPendingImport(null);
    setImportError(null);
  }

  function cancelImport() {
    setPendingImport(null);
  }

  return {
    handleDownload,
    handleExportMarkdown,
    handleExportDocument,
    exportBusy,
    exportError,
    handleUpload,
    pendingImport,
    importError,
    confirmImport,
    cancelImport,
  };
}
