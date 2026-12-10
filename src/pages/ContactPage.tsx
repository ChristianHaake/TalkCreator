import { useEffect, useRef, type ReactElement } from "react";
import { Link } from "react-router";
import { AtSign, ArrowLeft, ExternalLink, Mail } from "lucide-react";
import { useTranslation } from "../i18n";
import { useSession } from "../shared/SessionProvider";
import { CONTACT_EMAIL, ERROR_FORM_URL, FEATURE_FORM_URL } from "./supportLinks";
import styles from "./ContactPage.module.css";

type IconProps = { size: number };
type Profile = {
  name: string;
  account: string;
  href: string;
  Icon: (props: IconProps) => ReactElement;
};

// The brand glyphs are local inline SVG, so the contact page loads no
// third-party asset and no tracking pixel.
function LinkedinIcon({ size }: IconProps) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" focusable="false">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9Z" />
    </svg>
  );
}

function InstagramIcon({ size }: IconProps) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" focusable="false">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ThreadsIcon({ size }: IconProps) {
  return <AtSign aria-hidden="true" size={size} />;
}

const profiles: Profile[] = [
  { name: "LinkedIn", account: "Christian Haake", href: "https://www.linkedin.com/in/christianhaake/", Icon: LinkedinIcon },
  { name: "Instagram", account: "@_haake", href: "https://www.instagram.com/_haake/", Icon: InstagramIcon },
  { name: "Threads", account: "@_haake", href: "https://www.threads.com/@_haake", Icon: ThreadsIcon },
];

export function ContactPage() {
  const { state } = useSession();
  const { locale, t } = useTranslation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(
    document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : null,
  );

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const restoreFocusAfterReturn = () => {
    const previousTarget = returnFocusRef.current;
    window.setTimeout(() => {
      if (previousTarget?.isConnected) previousTarget.focus();
      else document.getElementById("app-home-link")?.focus();
    }, 0);
  };

  return (
    <div className={styles.container}>
      <div className={styles.backLink}>
        <Link to={state ? "/plan" : "/"} onClick={restoreFocusAfterReturn}>
          <ArrowLeft size={16} />
          {t(state ? "content.backToEditor" : "header.start")}
        </Link>
      </div>

      <article className={styles.article} lang={locale}>
        <h1 ref={headingRef} tabIndex={-1}>{t("contact.title")}</h1>
        <p>{t("contact.description")}</p>

        <h2>{t("contact.emailHeading")}</h2>
        <p className={styles.emailRow}>
          <a className={styles.emailLink} href={`mailto:${CONTACT_EMAIL}`}>
            <Mail aria-hidden="true" size={18} />
            <span>{CONTACT_EMAIL}</span>
          </a>
        </p>
        <p className={styles.reminder}>{t("contact.emailReminder")}</p>

        <h2>{t("contact.feedbackHeading")}</h2>
        <p>{t("contact.feedbackDescription")}</p>
        <div className={styles.feedbackLinks}>
          <a
            className={styles.pillLink}
            href={ERROR_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{t("contact.reportError")}</span>
            <ExternalLink aria-hidden="true" className={styles.externalIcon} size={14} />
            <span className="visually-hidden"> {t("content.opensNewTab")}</span>
          </a>
          <a
            className={styles.pillLink}
            href={FEATURE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{t("contact.suggestFeature")}</span>
            <ExternalLink aria-hidden="true" className={styles.externalIcon} size={14} />
            <span className="visually-hidden"> {t("content.opensNewTab")}</span>
          </a>
        </div>

        <h2>{t("contact.socialHeading")}</h2>
        <ul className={styles.profiles}>
          {profiles.map(({ name, account, href, Icon }) => (
            <li key={name}>
              <a className={styles.profileLink} href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={20} />
                <span className={styles.profileName}>{name}</span>{" "}
                <span className={styles.profileAccount}>{account}</span>
                <ExternalLink aria-hidden="true" className={styles.externalIcon} size={14} />
                <span className="visually-hidden"> {t("content.opensNewTab")}</span>
              </a>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
