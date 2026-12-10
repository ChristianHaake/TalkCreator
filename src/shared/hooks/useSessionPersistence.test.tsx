// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY } from "../../domain/projectSchema";
import type { InterviewState } from "../../domain/types";
import { LocaleProvider } from "../../i18n";
import { StrictMode } from "react";
import { useSessionPersistence } from "./useSessionPersistence";

const storage = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }));
vi.mock("idb-keyval", () => storage);

function Harness() {
  const session = useSessionPersistence();
  return <>
    <output aria-label="state">{session.state?.title}</output>
    <output aria-label="storage status">{session.storageStatus}</output>
    <output aria-label="recovery">{session.recovery?.kind ?? "none"}</output>
    <button onClick={session.downloadRecovery}>Download recovery</button>
    <button onClick={session.recoverWithFreshProject}>Start fresh</button>
    <button onClick={() => session.setState({ ...session.state!, title: "Edited project" })}>Edit</button>
    <button onClick={() => session.setState({ ...session.state!, title: "Newest project" })}>Edit newest</button>
    <button onClick={() => session.setState({
      ...session.state!,
      phases: { intro: [], main: [{ id: "q1", text: "Frage", notes: "" }], outro: [] },
    })}>Add question</button>
    <button onClick={session.undo}>Undo</button>
    <button onClick={session.redo}>Redo</button>
    <output aria-label="undo state">{session.canUndo ? "can" : "cannot"}</output>
    <output aria-label="redo state">{session.canRedo ? "can" : "cannot"}</output>
    <button onClick={session.clearSession}>Clear</button>
    <button onClick={() => session.applyProject(savedProject("Imported project"))}>Import</button>
  </>;
}

function renderHarness() {
  return render(<LocaleProvider><Harness /></LocaleProvider>);
}

function savedProject(title = "Saved project"): InterviewState {
  return {
    schemaVersion: 1,
    id: "saved",
    title,
    partner: "",
    created_at: "2026-07-29T00:00:00.000Z",
    updated_at: "2026-07-29T00:00:00.000Z",
    total_estimated_time: 0,
    phases: { intro: [], main: [], outro: [] },
    checklist: [],
    sources: [],
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

afterEach(async () => {
  cleanup();
  await new Promise((resolve) => setTimeout(resolve, 0));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  storage.get.mockReset();
  storage.set.mockReset();
  storage.del.mockReset();
});

beforeEach(() => {
  let owned = false;
  vi.stubGlobal("navigator", {
    language: "en",
    locks: { request: vi.fn(async (_name, _options, callback) => {
      const lock = owned ? null : { name: "talkcreator-project-editor" };
      if (lock) owned = true;
      await Promise.resolve();
      try { await callback(lock); } finally { if (lock) owned = false; }
    }) },
  });
  vi.stubGlobal("localStorage", { getItem: () => null, removeItem: vi.fn(), clear: vi.fn() });
  storage.get.mockResolvedValue(undefined);
  storage.set.mockResolvedValue(undefined);
  storage.del.mockResolvedValue(undefined);
});

describe("useSessionPersistence undo history", () => {
  it("undoes and redoes structural changes and reports a truthful state", async () => {
    storage.get.mockResolvedValue(savedProject());
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));

    expect(screen.getByLabelText("undo state")).toHaveTextContent("cannot");
    expect(screen.getByLabelText("redo state")).toHaveTextContent("cannot");

    await act(async () => {
      screen.getByRole("button", { name: "Add question" }).click();
    });
    await waitFor(() => expect(screen.getByLabelText("undo state")).toHaveTextContent("can"));
    expect(screen.getByLabelText("redo state")).toHaveTextContent("cannot");

    await act(async () => {
      screen.getByRole("button", { name: "Undo" }).click();
    });
    expect(screen.getByLabelText("state")).toHaveTextContent("Saved project");
    expect(screen.getByLabelText("redo state")).toHaveTextContent("can");

    await act(async () => {
      screen.getByRole("button", { name: "Redo" }).click();
    });
    expect(screen.getByLabelText("undo state")).toHaveTextContent("can");
    expect(screen.getByLabelText("redo state")).toHaveTextContent("cannot");
  });
});

describe("useSessionPersistence recovery and status", () => {
  it("acquires only one lock when StrictMode probes the effect", async () => {
    storage.get.mockResolvedValue(savedProject());
    render(<StrictMode><LocaleProvider><Harness /></LocaleProvider></StrictMode>);
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));
    expect(navigator.locks.request).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("storage status")).toHaveTextContent("saved");
  });

  it("keeps the lock until the unmount flush finishes", async () => {
    storage.get.mockResolvedValue(savedProject());
    const write = deferred<void>();
    storage.set.mockReturnValue(write.promise);
    const { unmount } = renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));
    await act(async () => { screen.getByRole("button", { name: "Edit" }).click(); });
    const request = vi.mocked(navigator.locks.request).mock.results[0]!.value;
    let released = false;
    void request.then(() => { released = true; });
    unmount();
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1));
    expect(released).toBe(false);
    await act(async () => { write.resolve(); await request; });
    expect(released).toBe(true);
  });
  it("blocks a second editor before reading or writing its saved project", async () => {
    vi.stubGlobal("navigator", {
      language: "en",
      locks: { request: vi.fn((_name, _options, callback) => callback(null)) },
    });
    renderHarness();
    // The lock is retried for a moment before another open tab is reported.
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("locked"), { timeout: 4000 });
    expect(storage.get).not.toHaveBeenCalled();
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.del).not.toHaveBeenCalled();
  });

  it("retries the lock before it reports another open tab", async () => {
    let attempt = 0;
    vi.stubGlobal("navigator", {
      language: "en",
      locks: { request: vi.fn(async (_name, _options, callback) => {
        attempt += 1;
        await callback(attempt === 1 ? null : { name: "talkcreator-project-editor" });
      }) },
    });
    storage.get.mockResolvedValue(savedProject());
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));
    expect(screen.getByLabelText("storage status")).not.toHaveTextContent("locked");
    expect(navigator.locks.request).toHaveBeenCalledTimes(2);
  });

  it.each(["absent", "rejected"])("keeps edit, import, reset and recovery temporary when locks are %s", async (kind) => {
    vi.stubGlobal("navigator", {
      language: "en",
      ...(kind === "rejected" ? { locks: { request: vi.fn().mockRejectedValue(new Error("Coordination blocked")) } } : {}),
    });
    storage.get.mockResolvedValue(savedProject());
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));
    expect(screen.getByLabelText("recovery")).toHaveTextContent("unavailable");
    await act(async () => { screen.getByRole("button", { name: "Edit" }).click(); });
    await act(async () => { screen.getByRole("button", { name: "Import" }).click(); });
    expect(screen.getByLabelText("state")).toHaveTextContent("Imported project");
    await act(async () => { screen.getByRole("button", { name: "Start fresh" }).click(); });
    await act(async () => { screen.getByRole("button", { name: "Clear" }).click(); });
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(screen.getByLabelText("recovery")).toHaveTextContent("unavailable");
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.del).not.toHaveBeenCalled();
    expect(localStorage.removeItem).not.toHaveBeenCalled();
  });

  it("keeps recovery from corrupt storage temporary without tab coordination", async () => {
    vi.stubGlobal("navigator", { language: "en" });
    storage.get.mockResolvedValue("{broken");
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("recovery")).toHaveTextContent("corrupt"));
    await act(async () => { screen.getByRole("button", { name: "Start fresh" }).click(); });
    expect(screen.getByLabelText("recovery")).toHaveTextContent("unavailable");
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.del).not.toHaveBeenCalled();
  });

  it.each([null, false, 0, ""])("preserves a malformed stored value (%s)", async (stored) => {
    storage.get.mockResolvedValue(stored);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("recovery")).toHaveTextContent("corrupt"));
    expect(storage.set).not.toHaveBeenCalled();
  });

  it("preserves corrupt IndexedDB data until fresh start is explicitly chosen", async () => {
    const corrupt = { schemaVersion: 1, title: "Unrecognized saved data" };
    storage.get.mockResolvedValue(corrupt);
    storage.set.mockResolvedValue(undefined);
    renderHarness();

    await waitFor(() => expect(screen.getByLabelText("recovery")).toHaveTextContent("corrupt"));
    expect(screen.getByLabelText("storage status")).toHaveTextContent("failed");
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(storage.set).not.toHaveBeenCalled();

    await act(async () => { screen.getByRole("button", { name: "Start fresh" }).click(); });
    expect(screen.getByLabelText("recovery")).toHaveTextContent("none");
    await waitFor(() => expect(storage.set).toHaveBeenCalledWith(STORAGE_KEY, expect.objectContaining({ schemaVersion: 1 })), { timeout: 3000 });
  });

  it("reports unavailable storage and does not claim the in-memory default is saved", async () => {
    storage.get.mockRejectedValue(new Error("IndexedDB blocked"));
    renderHarness();

    await waitFor(() => expect(screen.getByLabelText("recovery")).toHaveTextContent("unavailable"));
    expect(screen.getByLabelText("storage status")).toHaveTextContent("failed");
    expect(storage.set).not.toHaveBeenCalled();
    await act(async () => { screen.getByRole("button", { name: "Import" }).click(); });
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(screen.getByLabelText("state")).toHaveTextContent("Imported project");
    expect(screen.getByLabelText("recovery")).toHaveTextContent("unavailable");
    expect(storage.set).not.toHaveBeenCalled();
  });

  it("leaves the first visit empty and saves only an explicit project choice", async () => {
    const firstSave = deferred<void>();
    storage.set.mockReturnValue(firstSave.promise);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("empty"));
    expect(screen.getByLabelText("state")).toBeEmptyDOMElement();
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(storage.set).not.toHaveBeenCalled();
    await act(async () => { screen.getByRole("button", { name: "Import" }).click(); });
    expect(screen.getByLabelText("storage status")).toHaveTextContent("pending");
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1), { timeout: 3000 });
    expect(screen.getByLabelText("storage status")).toHaveTextContent("pending");
    await act(async () => { firstSave.resolve(); });
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("saved"));
  });

  it("parses a valid legacy localStorage project", async () => {
    storage.get.mockResolvedValue(undefined);
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify({
        schemaVersion: 1,
        id: "legacy",
        title: "Legacy project",
        partner: "",
        created_at: "2026-07-29T00:00:00.000Z",
        updated_at: "2026-07-29T00:00:00.000Z",
        total_estimated_time: 0,
        phases: { intro: [], main: [], outro: [] },
        checklist: [],
        sources: [],
      }),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Legacy project"));
    expect(screen.getByLabelText("recovery")).toHaveTextContent("none");
  });

  it("reports a failed write rather than a saved state", async () => {
    storage.get.mockResolvedValue(undefined);
    storage.set.mockRejectedValue(new Error("quota exceeded"));
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("empty"));
    await act(async () => { screen.getByRole("button", { name: "Import" }).click(); });
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("failed"), { timeout: 3000 });
  });

  it("serializes writes so a slow older write cannot finish after the newest one", async () => {
    storage.get.mockResolvedValue(savedProject());
    const firstWrite = deferred<void>();
    const newestWrite = deferred<void>();
    storage.set.mockImplementationOnce(() => firstWrite.promise).mockImplementationOnce(() => newestWrite.promise);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));

    await act(async () => { screen.getByRole("button", { name: "Edit" }).click(); });
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1), { timeout: 3000 });
    await act(async () => { screen.getByRole("button", { name: "Edit newest" }).click(); });
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(storage.set).toHaveBeenCalledTimes(1);

    await act(async () => { firstWrite.resolve(); });
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(2));
    expect(storage.set.mock.calls[1]?.[1]).toEqual(expect.objectContaining({ title: "Newest project" }));
    expect(screen.getByLabelText("storage status")).toHaveTextContent("pending");
    await act(async () => { newestWrite.resolve(); });
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("saved"));
  });

  it("serializes reset deletion before writing the fresh project", async () => {
    storage.get.mockResolvedValue(savedProject());
    const deletion = deferred<void>();
    storage.del.mockReturnValue(deletion.promise);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));

    await act(async () => { screen.getByRole("button", { name: "Clear" }).click(); });
    expect(storage.del).toHaveBeenCalledTimes(1);
    await act(async () => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(storage.set).not.toHaveBeenCalled();

    await act(async () => { deletion.resolve(); });
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1));
    expect(storage.set.mock.calls[0]?.[1]).toEqual(expect.objectContaining({ title: "Our Podcast Interview" }));
  });

  it("downloads the original corrupt payload on request", async () => {
    const corrupt = "{broken saved data";
    storage.get.mockResolvedValue(corrupt);
    const createObjectURL = vi.fn(() => "blob:recovery");
    const revokeObjectURL = vi.fn();
    vi.spyOn(URL, "createObjectURL").mockImplementation(createObjectURL);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(revokeObjectURL);
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    renderHarness();

    await waitFor(() => expect(screen.getByLabelText("recovery")).toHaveTextContent("corrupt"));
    screen.getByRole("button", { name: "Download recovery" }).click();
    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(click).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:recovery");
  });

  it("restores dirty draft on failed write so pagehide/visibilitychange can retry", async () => {
    storage.get.mockResolvedValue(savedProject());
    storage.set
      .mockRejectedValueOnce(new Error("transient failure"))
      .mockResolvedValueOnce(undefined);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));

    await act(async () => { screen.getByRole("button", { name: "Edit" }).click(); });
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("failed"), { timeout: 3000 });
    expect(storage.set).toHaveBeenCalledTimes(1);

    await act(async () => { window.dispatchEvent(new Event("pagehide")); });
    await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("saved"));
    expect(storage.set.mock.calls[1]?.[1]).toEqual(expect.objectContaining({ title: "Edited project" }));
  });

  it("flushes pending changes immediately on visibilitychange to hidden", async () => {
    storage.get.mockResolvedValue(savedProject());
    storage.set.mockResolvedValue(undefined);
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Saved project"));

    await act(async () => { screen.getByRole("button", { name: "Edit" }).click(); });
    expect(screen.getByLabelText("storage status")).toHaveTextContent("pending");
    expect(storage.set).not.toHaveBeenCalled();

    const originalVisibility = Object.getOwnPropertyDescriptor(document, "visibilityState");
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    try {
      await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
      await waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(screen.getByLabelText("storage status")).toHaveTextContent("saved"));
    } finally {
      if (originalVisibility) Object.defineProperty(document, "visibilityState", originalVisibility);
    }
  });

  it("migrates an unversioned legacy localStorage project on load", async () => {
    storage.get.mockResolvedValue(undefined);
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify({
        title: "Unversioned legacy",
        interviewee: "Ada",
        questions: [{ id: "q-1", question: "First?", notes: "" }],
      }),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    renderHarness();
    await waitFor(() => expect(screen.getByLabelText("state")).toHaveTextContent("Unversioned legacy"));
    expect(screen.getByLabelText("recovery")).toHaveTextContent("none");
    expect(screen.getByLabelText("storage status")).toHaveTextContent("saved");
  });
});
