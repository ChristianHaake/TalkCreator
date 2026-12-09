import { useCallback, useEffect, useRef, useState } from "react";
import { parseInterviewProject, STORAGE_KEY } from "../../domain/projectSchema";
import { createDefaultInterviewState } from "../../domain/types";
import type { InterviewState } from "../../domain/types";
import { get, set, del } from "idb-keyval";
import { useTranslation } from "../../i18n";

export type StorageStatus = "loading" | "empty" | "pending" | "saved" | "failed" | "locked";
export type StorageRecovery = { kind: "corrupt" } | { kind: "unavailable" };

function withFreshMetadata(state: InterviewState): InterviewState {
  const allQuestions = [...state.phases.intro, ...state.phases.main, ...state.phases.outro];
  return {
    ...state,
    updated_at: new Date().toISOString(),
    total_estimated_time: allQuestions.reduce((sum, q) => sum + (q.estimated_minutes ?? 0), 0),
  };
}

function downloadRecoveryPayload(payload: unknown) {
  const contents = typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  const url = URL.createObjectURL(new Blob([contents ?? ""], { type: "application/json;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "talkcreator-recovery.json";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function useSessionPersistence(enabled = true) {
  const [state, setStateRaw] = useState<InterviewState | null>(null);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>("loading");
  const [recovery, setRecovery] = useState<StorageRecovery | null>(null);
  const { locale } = useTranslation();
  const localeRef = useRef(locale);
  localeRef.current = locale;
  const recoveryPayloadRef = useRef<unknown>(undefined);
  const writesAllowedRef = useRef(false);
  const persistInitialRef = useRef(false);
  const storageQueueRef = useRef<Promise<void>>(Promise.resolve());
  const ownsEditorLockRef = useRef(false);
  const storageUnavailableRef = useRef(false);

  const pristineRef = useRef(false);
  const prevLocaleRef = useRef(locale);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    async function load() {
      try {
        let stored = await get(STORAGE_KEY);
        if (stored === undefined) {
          const legacy = localStorage.getItem(STORAGE_KEY);
          if (legacy !== null) {
            try { stored = JSON.parse(legacy); } catch { stored = legacy; }
          }
        }

        if (stored !== undefined) {
          const result = parseInterviewProject(stored);
          if (result.ok) {
            if (active) {
              writesAllowedRef.current = ownsEditorLockRef.current;
              setStateRaw(result.state);
              setStorageStatus(ownsEditorLockRef.current ? "saved" : "failed");
              if (!ownsEditorLockRef.current) {
                storageUnavailableRef.current = true;
                setRecovery({ kind: "unavailable" });
              }
            }
          } else if (active) {
            storageUnavailableRef.current = !ownsEditorLockRef.current;
            recoveryPayloadRef.current = stored;
            writesAllowedRef.current = false;
            setRecovery({ kind: "corrupt" });
            setStateRaw(null);
            setStorageStatus("failed");
          }
        } else if (active) {
          pristineRef.current = false;
          writesAllowedRef.current = ownsEditorLockRef.current;
          setStateRaw(null);
          setStorageStatus(ownsEditorLockRef.current ? "empty" : "failed");
          if (!ownsEditorLockRef.current) {
            storageUnavailableRef.current = true;
            setRecovery({ kind: "unavailable" });
          }
        }
      } catch (err) {
        console.error("Failed to load state", err);
        if (active) {
          writesAllowedRef.current = false;
          storageUnavailableRef.current = true;
          setRecovery({ kind: "unavailable" });
          setStateRaw(null);
          setStorageStatus("failed");
        }
      }
    }
    let releaseLock: (() => void) | undefined;
    let releaseOnPageHide: (() => void) | undefined;
    if (navigator.locks?.request) {
      // A tab that was just closed frees the lock only asynchronously, so the
      // request retries briefly before the editor reports another open tab.
      async function acquireLock(attemptsLeft: number): Promise<void> {
        let granted = false;
        await navigator.locks.request("talkcreator-project-editor", { ifAvailable: true }, async (lock) => {
          if (!active) return;
          if (!lock) return;
          granted = true;
          ownsEditorLockRef.current = true;
          const released = new Promise<void>((resolve) => { releaseLock = resolve; });
          await load();
          await released;
          // Keep ownership until queued writes finish, including the unmount flush.
          await storageQueueRef.current.catch(() => {});
          ownsEditorLockRef.current = false;
        });
        if (granted || !active) return;
        if (attemptsLeft > 0) {
          await new Promise((resolve) => setTimeout(resolve, 150));
          return acquireLock(attemptsLeft - 1);
        }
        setStorageStatus("locked");
      }
      // StrictMode cleans up its probe effect before this microtask acquires a lock.
      void Promise.resolve().then(() => {
        if (!active) return;
        return acquireLock(12);
      }).catch(() => {
        if (active) void load();
      });
      // Closing or reloading a tab must free the lock; unmount alone never runs.
      releaseOnPageHide = () => releaseLock?.();
      window.addEventListener("pagehide", releaseOnPageHide);
    } else {
      // Without atomic tab coordination, editing stays temporary rather than overwriting another tab.
      void load();
    }
    return () => {
      active = false;
      if (releaseOnPageHide) window.removeEventListener("pagehide", releaseOnPageHide);
      releaseLock?.();
    };
  }, [enabled]);

  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;
    if (pristineRef.current) setStateRaw(createDefaultInterviewState(locale));
  }, [locale]);

  const setState = useCallback((next: InterviewState) => {
    pristineRef.current = false;
    setStateRaw(next);
  }, []);

  // A confirmed import is an explicit replacement and can clear a recovery block.
  const applyProject = useCallback((next: InterviewState) => {
    pristineRef.current = false;
    dirtyRef.current = null;
    recoveryPayloadRef.current = undefined;
    setRecovery(storageUnavailableRef.current ? { kind: "unavailable" } : null);
    writesAllowedRef.current = ownsEditorLockRef.current && !storageUnavailableRef.current;
    if (!hydratedRef.current) persistInitialRef.current = true;
    setStateRaw(next);
  }, []);

  const recoverWithFreshProject = useCallback(() => {
    dirtyRef.current = null;
    recoveryPayloadRef.current = undefined;
    setRecovery(storageUnavailableRef.current ? { kind: "unavailable" } : null);
    writesAllowedRef.current = ownsEditorLockRef.current && !storageUnavailableRef.current;
    if (!hydratedRef.current) persistInitialRef.current = true;
    pristineRef.current = true;
    setStateRaw(createDefaultInterviewState(localeRef.current));
  }, []);

  const downloadRecovery = useCallback(() => {
    if (recoveryPayloadRef.current !== undefined) downloadRecoveryPayload(recoveryPayloadRef.current);
  }, []);

  const hydratedRef = useRef(false);
  const dirtyRef = useRef<InterviewState | null>(null);
  const saveVersionRef = useRef(0);
  const enqueueStorageOperation = useCallback((operation: () => Promise<void>) => {
    storageQueueRef.current = storageQueueRef.current.then(operation, operation);
    return storageQueueRef.current;
  }, []);
  const persist = useCallback(async (next: InterviewState, version: number) => {
    if (!writesAllowedRef.current) return;
    try {
      await enqueueStorageOperation(() => set(STORAGE_KEY, withFreshMetadata(next)));
      if (version === saveVersionRef.current) setStorageStatus("saved");
    } catch (err) {
      console.error("Failed to save state", err);
      if (version === saveVersionRef.current) setStorageStatus("failed");
    }
  }, [enqueueStorageOperation]);

  useEffect(() => {
    if (!state) return;
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      if (!persistInitialRef.current) return;
      persistInitialRef.current = false;
    }
    if (!writesAllowedRef.current) return;
    dirtyRef.current = state;
    const version = ++saveVersionRef.current;
    setStorageStatus("pending");
    const timeout = setTimeout(() => {
      const next = dirtyRef.current;
      dirtyRef.current = null;
      if (next) void persist(next, version);
    }, 1000);
    return () => clearTimeout(timeout);
  }, [state, persist]);

  useEffect(() => {
    function flush() {
      if (dirtyRef.current && writesAllowedRef.current) {
        const next = dirtyRef.current;
        dirtyRef.current = null;
        void persist(next, saveVersionRef.current);
      }
    }
    function onVisibilityChange() {
      if (document.visibilityState === "hidden") flush();
    }
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [persist]);

  useEffect(() => () => {
    if (dirtyRef.current && writesAllowedRef.current) {
      const next = dirtyRef.current;
      dirtyRef.current = null;
      void persist(next, saveVersionRef.current);
    }
  }, [persist]);

  const clearSession = useCallback(() => {
    dirtyRef.current = null;
    const version = ++saveVersionRef.current;
    setStorageStatus("pending");
    if (ownsEditorLockRef.current && !storageUnavailableRef.current) void enqueueStorageOperation(() => del(STORAGE_KEY)).catch((err) => {
      console.error("Failed to clear saved state", err);
      if (version === saveVersionRef.current) setStorageStatus("failed");
    });
    if (ownsEditorLockRef.current && !storageUnavailableRef.current) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (err) { console.error("Failed to clear legacy state", err); }
    }
    recoveryPayloadRef.current = undefined;
    setRecovery(null);
    writesAllowedRef.current = ownsEditorLockRef.current && !storageUnavailableRef.current;
    if (!hydratedRef.current) persistInitialRef.current = true;
    if (!writesAllowedRef.current) {
      setRecovery({ kind: "unavailable" });
      setStorageStatus("failed");
    }
    pristineRef.current = true;
    setStateRaw(createDefaultInterviewState(localeRef.current));
  }, [enqueueStorageOperation]);

  return { state, setState, clearSession, applyProject, storageStatus, recovery, downloadRecovery, recoverWithFreshProject };
}
