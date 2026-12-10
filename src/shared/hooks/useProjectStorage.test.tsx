// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import {
  MAX_PROJECT_FILE_BYTES,
  PROJECT_SCHEMA_VERSION,
} from "../../domain/projectSchema";
import type { InterviewState } from "../../domain/types";
import { LocaleProvider } from "../../i18n";
import { de } from "../../i18n/de";
import { en } from "../../i18n/en";
import { fr } from "../../i18n/fr";
import { es } from "../../i18n/es";
import { nl } from "../../i18n/nl";
import { useProjectStorage } from "./useProjectStorage";

// jsdom lacks native dialog methods; the browser suite exercises focus and Escape.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
}

const currentProject: InterviewState = {
  schemaVersion: PROJECT_SCHEMA_VERSION,
  id: "current",
  title: "Current project",
  partner: "",
  created_at: "2026-07-29T00:00:00.000Z",
  updated_at: "2026-07-29T00:00:00.000Z",
  total_estimated_time: 0,
  phases: { intro: [], main: [], outro: [] },
  checklist: [
    { id: "checked-item", text: "Completed task", checked: true },
    { id: "open-item", text: "Open task", checked: false },
  ],
  sources: [],
};

const importedProject = {
  ...currentProject,
  id: "imported",
  title: "Imported project",
};

function Harness({ project = currentProject }: { project?: InterviewState }) {
  const [state, setState] = useState(project);
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    handleUpload,
    handleDownload,
    handleExportMarkdown,
    pendingImport,
    importError,
    confirmImport,
    cancelImport,
  } = useProjectStorage(state, setState);

  return (
    <>
      <button type="button" onClick={() => inputRef.current?.click()}>
        Laden
      </button>
      <button type="button" onClick={handleDownload}>JSON exportieren</button>
      <button type="button" onClick={handleExportMarkdown}>Markdown exportieren</button>
      <input
        aria-label="Projektdatei"
        onChange={handleUpload}
        ref={inputRef}
        type="file"
      />
      <output aria-label="Aktuelles Projekt">{state.title}</output>
      {importError && <p role="alert">{importError}</p>}
      {pendingImport && (
        <ConfirmDialog
          title="Projekt importieren?"
          message="Das aktuelle Projekt wird ersetzt."
          confirmLabel="Projekt importieren"
          danger
          onConfirm={confirmImport}
          onCancel={cancelImport}
        />
      )}
    </>
  );
}

function renderHarness(project = currentProject) {
  return render(
    <LocaleProvider>
      <Harness project={project} />
    </LocaleProvider>,
  );
}

// The locale provider prefers the stored choice over the browser language, so
// the storage is the only deterministic way to pin the interface language.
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

beforeEach(() => {
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: new MemoryStorage(),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("project exports", () => {
  function captureDownload() {
    const result = { contents: "", filename: "" };
    const OriginalBlob = Blob;
    vi.stubGlobal("Blob", class extends OriginalBlob {
      constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        result.contents = String(parts?.[0] ?? "");
      }
    });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:export");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      result.filename = this.download;
    });
    return result;
  }

  it.each([
    ["Überblick 2026", "überblick_2026"],
    ["学校", "学校"],
    ["  ! ? ", "talkcreator"],
    ["Cafe\u0301", "café"],
  ])("retains Unicode in JSON and Markdown filenames: %s", async (title, filename) => {
    const download = captureDownload();
    renderHarness({ ...currentProject, title });
    await userEvent.click(screen.getByRole("button", { name: "JSON exportieren" }));
    expect(download.filename).toBe(`${filename}.json`);
    expect(JSON.parse(download.contents).title).toBe(title);
    await userEvent.click(screen.getByRole("button", { name: "Markdown exportieren" }));
    expect(download.filename).toBe(`${filename}.md`);
  });

  it.each(Object.entries({ de, en, fr, es, nl }))("exports target and total time in %s", async (locale, dictionary) => {
    const download = captureDownload();
    window.localStorage.setItem("interview-creator-locale", locale);
    renderHarness({
      ...currentProject,
      target_minutes: 20,
      phases: { intro: [{ id: "q", text: "Question", notes: "", estimated_minutes: 2 }], main: [], outro: [] },
    });
    await userEvent.click(screen.getByRole("button", { name: "Markdown exportieren" }));
    expect(download.contents).toContain(`**${dictionary["budget.target"]}** 20`);
    expect(download.contents).toContain(`**${dictionary["preview.totalTime"]}** ${dictionary["preview.approx"]} 2 ${dictionary["preview.minutes"]}`);
    await userEvent.click(screen.getByRole("button", { name: "JSON exportieren" }));
    expect(JSON.parse(download.contents)).toMatchObject({ schemaVersion: PROJECT_SCHEMA_VERSION, target_minutes: 20, total_estimated_time: 2 });
  });

  it("keeps user syntax literal, notes together, and only HTTPS sources linked", async () => {
    const download = captureDownload();
    const question = "*literal* <img src=x> &amp;\n# no heading\n- no list\n    no code";
    const notes = "first\n> literal quote\n\n<script>alert(1)</script>";
    renderHarness({
      ...currentProject,
      title: "A [title]\n# injected",
      partner: "<b>Partner</b>",
      target_minutes: 20,
      phases: { intro: [{ id: "q", text: question, notes, estimated_minutes: 2, is_backup: true }], main: [], outro: [] },
      checklist: [{ id: "c", text: "[task]\n# literal", checked: true }],
      sources: [
        { id: "safe", title: "A ](title)", url: " HTTPS://example.org/a(b)?x=1&y=2 " },
        ...["javascript:alert(1)", "data:text/html,<b>x</b>", "http://example.org", "/relative", "file:///tmp/x"].map((url, i) => ({ id: String(i), title: "Unsafe", url })),
      ],
    });
    await userEvent.click(screen.getByRole("button", { name: "Markdown exportieren" }));
    const { container } = render(<ReactMarkdown>{download.contents}</ReactMarkdown>);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1")).toHaveTextContent("A [title] # injected");
    expect(container.querySelectorAll("h3")).toHaveLength(1);
    expect(container.querySelectorAll("blockquote")).toHaveLength(1);
    expect(container.querySelectorAll("img,script,pre")).toHaveLength(0);
    expect(container.querySelectorAll("a")).toHaveLength(1);
    expect(container.querySelector("a")).toHaveAttribute("href", "https://example.org/a%28b%29?x=1&y=2");
    expect(container.querySelector("a")).toHaveTextContent("A ](title)");
    expect(container).toHaveTextContent("*literal* <img src=x> &amp;");
    expect(container).toHaveTextContent("javascript:alert(1)");
    expect(container).toHaveTextContent("Target time (min): 20");
    expect(container).toHaveTextContent("approx. 2");
    expect(container.querySelector("blockquote")).toHaveTextContent("<script>alert(1)</script>");
  });

  it.each(["https://example.org/?q=&copy;", "https://example.org/?q=&#41;"])("preserves entity-like URL characters: %s", async (url) => {
    const download = captureDownload();
    renderHarness({ ...currentProject, sources: [{ id: "source", title: "Exact URL", url }] });
    await userEvent.click(screen.getByRole("button", { name: "Markdown exportieren" }));
    const { container } = render(<ReactMarkdown>{download.contents}</ReactMarkdown>);
    expect(container.querySelector("a")).toHaveAttribute("href", url);
  });
});

describe("useProjectStorage import flow", () => {
  it("exports checklist completion state in Markdown", async () => {
    let exportedMarkdown = "";
    const OriginalBlob = Blob;
    class CapturedBlob extends OriginalBlob {
      constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        exportedMarkdown = String(parts?.[0] ?? "");
      }
    }
    vi.stubGlobal("Blob", CapturedBlob);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:markdown");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Markdown exportieren" }));

    expect(exportedMarkdown).toContain("- [x] Completed task");
    expect(exportedMarkdown).toContain("- [ ] Open task");
  });

  it("keeps the current project until a valid import is confirmed", async () => {
    const user = userEvent.setup();
    renderHarness();
    const loadButton = screen.getByRole("button", { name: "Laden" });
    const input = screen.getByLabelText("Projektdatei");
    const file = new File(
      [JSON.stringify(importedProject)],
      "project.json",
      { type: "application/json" },
    );

    loadButton.focus();
    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Current project",
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Current project",
    );
    expect(loadButton).toHaveFocus();

    fireEvent.change(input, { target: { files: [file] } });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Current project",
    );
    expect(loadButton).toHaveFocus();

    fireEvent.change(input, { target: { files: [file] } });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Projekt importieren" }),
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Imported project",
    );

    fireEvent.change(input, { target: { files: [file] } });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("shows invalid files inline and never opens confirmation", async () => {
    const user = userEvent.setup();
    renderHarness();
    const input = screen.getByLabelText("Projektdatei");

    await user.upload(
      input,
      new File(["{"], "invalid.json", { type: "application/json" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "does not contain valid JSON",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Current project",
    );

    await user.upload(
      input,
      new File(
        [JSON.stringify({ ...importedProject, schemaVersion: "1" })],
        "wrong-schema.json",
        { type: "application/json" },
      ),
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "schema version is invalid",
      );
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("rejects oversized files before reading them", async () => {
    const user = userEvent.setup();
    renderHarness();
    const input = screen.getByLabelText("Projektdatei");

    await user.upload(
      input,
      new File(
        ["x".repeat(MAX_PROJECT_FILE_BYTES + 1)],
        "large.json",
        { type: "application/json" },
      ),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The project file is too large",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ignores an older file read that finishes after the latest selection", async () => {
    class ControlledFileReader {
      static instances: ControlledFileReader[] = [];
      onload: ((event: ProgressEvent<FileReader>) => void) | null = null;
      onerror: (() => void) | null = null;

      readAsText() {
        ControlledFileReader.instances.push(this);
      }

      finish(contents: string) {
        this.onload?.({
          target: { result: contents },
        } as unknown as ProgressEvent<FileReader>);
      }
    }
    vi.stubGlobal("FileReader", ControlledFileReader);
    const user = userEvent.setup();
    renderHarness();
    const input = screen.getByLabelText("Projektdatei");
    const older = new File(["older"], "older.json", {
      type: "application/json",
    });
    const newer = new File(["newer"], "newer.json", {
      type: "application/json",
    });

    fireEvent.change(input, { target: { files: [older] } });
    fireEvent.change(input, { target: { files: [newer] } });
    expect(ControlledFileReader.instances).toHaveLength(2);

    ControlledFileReader.instances[1]?.finish(
      JSON.stringify({ ...importedProject, title: "Latest project" }),
    );
    ControlledFileReader.instances[0]?.finish("{");

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Projekt importieren" }),
    );
    expect(screen.getByLabelText("Aktuelles Projekt")).toHaveTextContent(
      "Latest project",
    );
  });
});
