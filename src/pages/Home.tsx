import { DragDropContext } from "@hello-pangea/dnd";
import type { DropResult, ResponderProvided } from "@hello-pangea/dnd";
import { ArrowLeft, Download, FileText, FileUp, Folder, LayoutTemplate, Printer, Trash2, Undo2, Redo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ActionMenu } from "../components/ui/ActionMenu";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { MAX_QUESTIONS_PER_PHASE } from "../domain/projectSchema";
import { createBlankProject, createProjectFromTemplate, type TemplateId } from "../domain/templates";
import type { InterviewPhases } from "../domain/types";
import { TalkCanvas } from "../features/canvas/TalkCanvas";
import { TalkPreview } from "../features/canvas/TalkPreview";
import { moveQuestionWithAnnouncement } from "../features/canvas/questionMove";
import { TemplatePicker } from "../features/templates/TemplatePicker";
import { StartScreen } from "../features/start/StartScreen";
import { useTranslation } from "../i18n";
import { STYLE_NONCE } from "../shared/csp";
import { useProjectStorage } from "../shared/hooks/useProjectStorage";
import { useSession } from "../shared/SessionProvider";
import styles from "./Home.module.css";

const droppablePhase: Record<string, keyof InterviewPhases> = {
  "intro-list": "intro",
  "main-list": "main",
  "outro-list": "outro",
};

export function Home() {
  const {
    state, setState, clearSession, applyProject, storageStatus, recovery,
    downloadRecovery, recoverWithFreshProject, undo, redo, canUndo, canRedo,
  } = useSession();
  const { t, locale } = useTranslation();
  const navigate = useNavigate();
  const isEditor = useLocation().pathname === "/plan";
  const [canvasRevision, setCanvasRevision] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);
  const [recoveryResetOpen, setRecoveryResetOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [pendingTemplate, setPendingTemplate] = useState<{ id: TemplateId; example: boolean } | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const ready = storageStatus !== "loading" && storageStatus !== "locked" && recovery?.kind !== "corrupt";
  const hasProject = Boolean(state);
  useEffect(() => {
    if (!ready) return;
    const before = document.activeElement;
    const frame = requestAnimationFrame(() => {
      // Content pages restore their opening header/footer link on return.
      const focused = document.activeElement;
      // Focus moved since scheduling: the user (or a test) already aimed
      // somewhere, so the automatic focus must not steal it back.
      if (focused && focused !== document.body && focused !== before) return;
      if (focused && focused !== document.body && !pageRef.current?.contains(focused)) return;
      const target = pageRef.current?.querySelector<HTMLElement>(isEditor
        ? '[data-testid="talk-canvas"] input, [data-testid="talk-canvas"] h1 button'
        : "#start-heading");
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [isEditor, ready, hasProject, canvasRevision]);
  const configInputRef = useRef<HTMLInputElement>(null);

  // Ctrl/Cmd+Z und Ctrl/Cmd+Shift+Z steuern den Projektverlauf; in
  // Texteingaben bleibt die native Rückgängig-Funktion des Browsers aktiv.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);
  const {
    handleDownload,
    handleExportMarkdown,
    handleUpload,
    pendingImport,
    importError,
    confirmImport,
    cancelImport,
  } = useProjectStorage(state, (next) => {
    applyProject(next);
    setCanvasRevision((revision) => revision + 1);
    navigate("/plan");
  });

  if (storageStatus === "locked") {
    return <div className={styles.container}>
      <p role="status">{t("storage.otherTab")}</p>
      <div className={styles.recoveryActions}>
        <button type="button" onClick={() => window.location.reload()}>{t("storage.retryOpen")}</button>
      </div>
    </div>;
  }
  if (!state && isEditor && storageStatus === "loading") {
    return <div className={styles.loadingState}>{t("home.loadingProject")}</div>;
  }

  const corruptStorage = recovery?.kind === "corrupt";
  if (!state && isEditor && storageStatus !== "loading" && !corruptStorage) {
    return <Navigate to="/" replace />;
  }

  const openProject = (id: TemplateId, example: boolean) => {
    applyProject(example ? createProjectFromTemplate(id, locale) : createBlankProject(id, locale));
    setCanvasRevision((revision) => revision + 1);
    setMobileView("edit");
    navigate("/plan");
  };

  const requestProject = (id: TemplateId, example: boolean) => {
    if (state || corruptStorage) setPendingTemplate({ id, example });
    else openProject(id, example);
  };

  const confirmTemplate = () => {
    if (pendingTemplate) {
      openProject(pendingTemplate.id, pendingTemplate.example);
    }
    setPendingTemplate(null);
  };

  const handleDragEnd = (result: DropResult, provided: ResponderProvided) => {
    if (!state) return;
    if (!result.destination) return;

    const sourcePhase = droppablePhase[result.source.droppableId];
    const destinationPhase = droppablePhase[result.destination.droppableId];
    if (!sourcePhase || !destinationPhase) return;
    if (
      sourcePhase === destinationPhase &&
      result.source.index === result.destination.index
    ) {
      return;
    }

    const moveResult = moveQuestionWithAnnouncement({
      phases: state.phases,
      source: { phase: sourcePhase, index: result.source.index },
      destination: {
        phase: destinationPhase,
        index: result.destination.index,
      },
      announce: provided.announce,
      blockedMessage: t("editor.moveQuestionBlocked", {
        max: MAX_QUESTIONS_PER_PHASE,
      }),
      successMessage: t("editor.moveQuestionSuccess", {
        section: t(`editor.${destinationPhase}Title`),
        position: result.destination.index + 1,
      }),
    });

    if (!moveResult.moved) return;
    setState({ ...state, phases: moveResult.phases });
  };

  return (
    <div ref={pageRef} className={isEditor || corruptStorage ? styles.container : styles.startContainer}>
      {(state || recovery) && <div className={styles.storageStatus} role={storageStatus === "failed" ? "alert" : "status"} aria-live={storageStatus === "failed" ? "assertive" : "polite"}>
        {recovery?.kind === "unavailable"
          ? t("storage.temporarySession")
          : corruptStorage
            ? t("storage.corruptStored")
            : storageStatus === "pending"
              ? t("storage.savePending")
              : storageStatus === "failed"
                ? t("storage.saveFailed")
                : t("storage.saveSaved")}
      </div>}
      {corruptStorage && (
        <div className={styles.recoveryActions}>
          <button type="button" onClick={downloadRecovery}>{t("storage.downloadRecovery")}</button>
          <button type="button" onClick={() => configInputRef.current?.click()}>{t("home.load")}</button>
          <button type="button" onClick={() => setRecoveryResetOpen(true)}>{t("storage.startFresh")}</button>
        </div>
      )}
      <input
        accept=".json,application/json"
        aria-hidden="true"
        className="visually-hidden"
        onChange={handleUpload}
        ref={configInputRef}
        tabIndex={-1}
        type="file"
      />
      {!isEditor && !corruptStorage && <>
        {storageStatus === "loading" && <p className={styles.startLoading} role="status">{t("home.loadingProject")}</p>}
        <StartScreen
          project={state}
          busy={storageStatus === "loading"}
          onSelectFormat={(id) => requestProject(id, false)}
          onExample={() => requestProject("podcast", true)}
          onOpenProject={() => configInputRef.current?.click()}
          onResume={() => navigate("/plan")}
        />
      </>}
      {isEditor && state && !corruptStorage && <>
      <Link to="/" className={styles.startLink}><ArrowLeft size={17} aria-hidden="true" />{t("header.start")}</Link>
      <section className={styles.actionBar} aria-label={t("home.actionBar")}>
        <div className={styles.actionBarInner}>
        <ActionMenu
          align="start"
          direction="down"
          icon={<Folder aria-hidden="true" size={17} />}
          label={t("home.project")}
          testId="project-menu"
        >
          {(close) => (
            <>
              <button
                aria-describedby={importError ? "project-import-error" : undefined}
                onClick={() => {
                  close();
                  configInputRef.current?.click();
                }}
                type="button"
              >
                <FileUp aria-hidden="true" size={17} />
                {t("home.load")}
              </button>
              <button
                onClick={() => {
                  close();
                  handleDownload();
                }}
                type="button"
              >
                <Download aria-hidden="true" size={17} />
                {t("home.save")}
              </button>
              <hr className={styles.actionSeparator} />
              <button
                data-danger="true"
                onClick={() => {
                  // Das Menü bleibt offen, damit der Bestätigungsdialog den
                  // Fokus auf diesen Eintrag zurückgeben kann.
                  setResetOpen(true);
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" size={17} />
                {t("home.resetProject")}
              </button>
            </>
          )}
        </ActionMenu>
        <div className={styles.actionGroup}>
          <button
            aria-label={t("home.undo")}
            className={styles.iconButton}
            disabled={!canUndo}
            onClick={undo}
            title={t("home.undoTitle")}
            type="button"
          >
            <Undo2 aria-hidden="true" size={18} />
          </button>
          <button
            aria-label={t("home.redo")}
            className={styles.iconButton}
            disabled={!canRedo}
            onClick={redo}
            title={t("home.redoTitle")}
            type="button"
          >
            <Redo2 aria-hidden="true" size={18} />
          </button>
        </div>
        <ActionMenu
          align="end"
          direction="down"
          icon={<Download aria-hidden="true" size={17} />}
          label={t("home.export")}
          primary
          testId="export-menu"
        >
          {(close) => (
            <>
              <button
                onClick={() => {
                  close();
                  handleExportMarkdown();
                }}
                type="button"
              >
                <FileText aria-hidden="true" size={17} />
                {t("home.exportMd")}
              </button>
              <button
                onClick={() => {
                  close();
                  window.print();
                }}
                type="button"
              >
                <Printer aria-hidden="true" size={17} />
                {t("home.print")}
              </button>
            </>
          )}
        </ActionMenu>
        {importError && (
          <p className={styles.importError} id="project-import-error" role="alert">
            {importError}
          </p>
        )}
        </div>
      </section>
      <section className={styles.canvasPanel} aria-label={t("home.canvasTitle")}>
        <div className={styles.panelHeading}>
          <div>
            <span className={styles.panelKicker}>{t("home.canvasTitle")}</span>
            <h2>{t("home.canvasDescription")}</h2>
            <p className={styles.editorHint}>{t("start.editorHint")}</p>
          </div>
          <div className={styles.headingActions}>
            <button
              className={styles.templateButton}
              onClick={() => setPickerOpen(true)}
              type="button"
            >
              <LayoutTemplate aria-hidden="true" size={16} />
              {t("templates.newButton")}
            </button>
          </div>
        </div>

        <div className={styles.mobileViewSwitch} role="group" aria-label={t("home.switchView")}>
          <button
            type="button"
            aria-pressed={mobileView === "edit"}
            onClick={() => setMobileView("edit")}
          >
            {t("home.editView")}
          </button>
          <button
            type="button"
            aria-pressed={mobileView === "preview"}
            onClick={() => setMobileView("preview")}
          >
            {t("home.previewView")}
          </button>
        </div>

        <div className={`${styles.canvasStage} ${mobileView === "preview" ? styles.editorHiddenOnMobile : ""}`}>
          <DragDropContext key={canvasRevision} nonce={STYLE_NONCE} onDragEnd={handleDragEnd}>
            <TalkCanvas state={state} onChange={setState} />
          </DragDropContext>
        </div>
        {mobileView === "preview" && (
          <div className={styles.mobilePreview}>
            <TalkPreview state={state} />
          </div>
        )}
      </section>


      </>}

      {importError && (corruptStorage || !isEditor) && (
        <p className={styles.importError} id="project-import-error" role="alert">{importError}</p>
      )}

      {pickerOpen && (
        <TemplatePicker
          onSelect={(id) => {
            setPickerOpen(false);
            requestProject(id, true);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {pendingTemplate && (
        <ConfirmDialog
          title={t(pendingTemplate.example ? "templates.overwriteTitle" : "start.replaceTitle")}
          message={t("templates.overwriteMessage")}
          confirmLabel={t(pendingTemplate.example ? "templates.overwriteConfirm" : "start.newStart")}
          danger
          onConfirm={confirmTemplate}
          onCancel={() => setPendingTemplate(null)}
        />
      )}

      {pendingImport && (
        <ConfirmDialog
          title={t("storage.importTitle")}
          message={t(state || corruptStorage ? "storage.importMessage" : "start.importMessage")}
          confirmLabel={t("storage.importConfirm")}
          danger
          onConfirm={confirmImport}
          onCancel={cancelImport}
        />
      )}

      {resetOpen && (
        <ConfirmDialog
          title={t("home.resetTitle")}
          message={t("home.resetConfirm")}
          confirmLabel={t("home.resetConfirmButton")}
          danger
          onConfirm={() => {
            clearSession();
            setCanvasRevision((revision) => revision + 1);
            setResetOpen(false);
          }}
          onCancel={() => setResetOpen(false)}
        />
      )}

      {recoveryResetOpen && (
        <ConfirmDialog
          title={t("home.resetTitle")}
          message={t("home.resetConfirm")}
          confirmLabel={t("storage.startFresh")}
          danger
          onConfirm={() => {
            recoverWithFreshProject();
            setRecoveryResetOpen(false);
            navigate("/plan");
          }}
          onCancel={() => setRecoveryResetOpen(false)}
        />
      )}
    </div>
  );
}
