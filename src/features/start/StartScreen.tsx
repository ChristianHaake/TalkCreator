import { ArrowRight, BookOpen, FileText, FolderOpen, GraduationCap, MessagesSquare, Mic, Scale } from "lucide-react";
import type { ComponentType } from "react";
import type { TemplateId } from "../../domain/templates";
import type { InterviewState } from "../../domain/types";
import { useTranslation } from "../../i18n";
import styles from "./StartScreen.module.css";

type Props = {
  project: InterviewState | null;
  busy: boolean;
  onSelectFormat: (id: TemplateId) => void;
  onExample: () => void;
  onOpenProject: () => void;
  onResume: () => void;
};

const formats: { id: TemplateId; Icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }> }[] = [
  { id: "interview", Icon: MessagesSquare },
  { id: "podcast", Icon: Mic },
  { id: "debate", Icon: Scale },
  { id: "lesson", Icon: GraduationCap },
];

export function StartScreen({ project, busy, onSelectFormat, onExample, onOpenProject, onResume }: Props) {
  const { t } = useTranslation();

  return (
    <section className={styles.start} data-testid="start-screen" aria-labelledby="start-heading" aria-busy={busy}>
      {project && (
        <div className={styles.resume}>
          <FileText size={26} aria-hidden="true" />
          <div className={styles.resumeCopy}>
            <div className={styles.resumeLabel}>{t("start.lastPlan")}</div>
            <div className={styles.resumeTitle}>{project.title.trim() || t("start.untitled")}</div>
          </div>
          <button type="button" className={styles.resumeButton} data-testid="resume-project" disabled={busy} onClick={onResume}>
            {t("start.resume")}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={styles.intro}>
        <p className={styles.eyebrow}>{t("start.eyebrow")}</p>
        <h1 tabIndex={-1} id="start-heading" className={styles.heading}>{t("start.heading")}</h1>
        <p className={styles.lead}>{t("start.lead")}</p>
      </div>

      <ol className={styles.steps} role="list">
        {(["start.step1", "start.step2", "start.step3"] as const).map((key, index) => (
          <li key={key}>
            <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
            <span>{t(key)}</span>
          </li>
        ))}
      </ol>

      <div className={styles.formats}>
        {formats.map(({ id, Icon }) => (
          <button
            key={id}
            type="button"
            className={styles.format}
            data-testid={`start-format-${id}`}
            disabled={busy}
            onClick={() => onSelectFormat(id)}
          >
            <span className={styles.formatIcon}><Icon size={23} aria-hidden={true} /></span>
            <span className={styles.formatCopy}>
              <span className={styles.formatTitle}>{t(`templates.${id}.name`)}</span>
              <span className={styles.formatDescription}>{t(`start.${id}Description`)}</span>
            </span>
            <ArrowRight className={styles.formatArrow} size={18} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className={styles.secondaryActions}>
        <button type="button" className={styles.textButton} disabled={busy} onClick={onOpenProject}>
          <FolderOpen size={17} aria-hidden="true" />
          {t("start.open")}
        </button>
        <button type="button" className={styles.textButton} data-testid="start-example" disabled={busy} onClick={onExample}>
          <BookOpen size={17} aria-hidden="true" />
          {t("start.example")}
        </button>
      </div>
    </section>
  );
}
