// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createDefaultInterviewState } from "../../domain/types";
import { LocaleProvider } from "../../i18n";
import { useProjectStorage } from "./useProjectStorage";
import { exportPdf } from "../../features/export/pdf";

vi.mock("../../features/export/pdf", () => ({ exportPdf: vi.fn() }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it("reports failed generation, unlocks retry, prevents duplicate exports and keeps the project", async () => {
  const state = createDefaultInterviewState("de");
  const change = vi.fn();
  let reject!: (reason: Error) => void;
  vi.mocked(exportPdf).mockReturnValueOnce(new Promise((_, no) => { reject = no; }));
  const create = vi.fn().mockReturnValue("blob:test");
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  function Harness() {
    const { handleExportDocument, exportBusy, exportError } = useProjectStorage(state, change);
    return <><button onClick={() => void handleExportDocument("pdf")}>PDF</button><output>{exportBusy ? "busy" : "ready"}</output>{exportError && <p role="alert">{exportError}</p>}</>;
  }
  render(<LocaleProvider initialLocale="de"><Harness /></LocaleProvider>);
  fireEvent.click(screen.getByText("PDF"));
  await waitFor(() => expect(exportPdf).toHaveBeenCalledOnce());
  fireEvent.click(screen.getByText("PDF"));
  expect(exportPdf).toHaveBeenCalledOnce();
  reject(new Error("generation failed"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Bitte versuche es erneut");
  expect(screen.getByText("ready")).toBeInTheDocument();
  vi.mocked(exportPdf).mockResolvedValueOnce(new Blob(["PDF"], { type: "application/pdf" }));
  fireEvent.click(screen.getByText("PDF"));
  await waitFor(() => expect(click).toHaveBeenCalledOnce());
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(create).toHaveBeenCalledOnce();
  expect(change).not.toHaveBeenCalled();
});

it("explains unsupported PDF characters and offers DOCX without downloading a broken PDF", async () => {
  vi.mocked(exportPdf).mockRejectedValueOnce(Object.assign(new Error("missing glyph"), { code: "unsupported-pdf-characters" }));
  const create = vi.fn();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
  function Harness() {
    const { handleExportDocument, exportBusy, exportError } = useProjectStorage(createDefaultInterviewState("de"), vi.fn());
    return <><button onClick={() => void handleExportDocument("pdf")}>PDF</button><output>{exportBusy ? "busy" : "ready"}</output>{exportError && <p role="alert">{exportError}</p>}</>;
  }
  render(<LocaleProvider initialLocale="de"><Harness /></LocaleProvider>);
  fireEvent.click(screen.getByText("PDF"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Word (DOCX)");
  expect(screen.getByText("ready")).toBeInTheDocument();
  expect(create).not.toHaveBeenCalled();
});
