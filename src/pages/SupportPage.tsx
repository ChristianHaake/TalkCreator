import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowLeft, Coffee, ExternalLink } from "lucide-react";
import { useTranslation } from "../i18n";
import { useSession } from "../shared/SessionProvider";
import type { Locale } from "../domain/types";
import {
  BUY_ME_A_COFFEE_URL,
  CONTACT_EMAIL,
  ERROR_FORM_URL,
  FEATURE_FORM_URL,
} from "./supportLinks";
import styles from "./SupportPage.module.css";

type SupportCopy = {
  title: string;
  heading: string;
  coffee: string;
  external: string;
  description: string;
  otherTitle: string;
  otherDescription: string;
  report: string;
  suggest: string;
  contact: string;
};

const copy: Record<Locale, SupportCopy> = {
  de: {
    title: "Unterstützen",
    heading: "Wenn dir die App hilft, spendier mir einen Kaffee",
    coffee: "Kaffee spendieren",
    external:
      "Der Link öffnet Buy Me a Coffee in einem neuen Tab. Erst dort wird eine Verbindung zum Anbieter hergestellt; diese Seite lädt kein Spenden-Widget.",
    description:
      "TalkCreator bleibt kostenlos, auch ohne Beitrag. Ich pflege die App, behebe Fehler und teste sie auf verschiedenen Geräten. Ein Kaffee unterstützt diese Arbeit freiwillig.",
    otherTitle: "Auch ohne Geld helfen",
    otherDescription:
      "Ein Fehlerbericht oder eine Idee hilft mir ebenfalls, TalkCreator zu verbessern.",
    report: "Fehler melden",
    suggest: "Funktion vorschlagen",
    contact: "Für andere Fragen:",
  },
  en: {
    title: "Support",
    heading: "If the app helps you, buy me a coffee",
    coffee: "Buy me a coffee",
    external:
      "This link opens Buy Me a Coffee in a new tab. The provider is contacted only then; this page loads no donation widget.",
    description:
      "TalkCreator stays free, with or without a contribution. I maintain the app, fix bugs, and test it on different devices. A coffee supports this work voluntarily.",
    otherTitle: "Help without paying",
    otherDescription:
      "A bug report or an idea also helps me improve TalkCreator.",
    report: "Report an error",
    suggest: "Suggest a feature",
    contact: "For other questions:",
  },
  fr: {
    title: "Soutenir",
    heading: "Si l’application vous aide, offrez-moi un café",
    coffee: "Offrir un café",
    external:
      "Ce lien ouvre Buy Me a Coffee dans un nouvel onglet. Le fournisseur n’est contacté qu’à ce moment-là ; cette page ne charge aucun widget de don.",
    description:
      "TalkCreator reste gratuit, avec ou sans contribution. J’entretiens l’application, corrige les bugs et la teste sur différents appareils. Un café soutient librement ce travail.",
    otherTitle: "Aider sans payer",
    otherDescription:
      "Un signalement de bug ou une idée m’aide aussi à améliorer TalkCreator.",
    report: "Signaler un bug",
    suggest: "Proposer une fonctionnalité",
    contact: "Pour toute autre question :",
  },
  es: {
    title: "Apoyar",
    heading: "Si la aplicación te ayuda, invítame a un café",
    coffee: "Invitar a un café",
    external:
      "Este enlace abre Buy Me a Coffee en una pestaña nueva. El proveedor solo recibe una conexión entonces; esta página no carga ningún widget de donación.",
    description:
      "TalkCreator sigue siendo gratuita, con o sin aportaciones. Mantengo la aplicación, corrijo errores y la pruebo en distintos dispositivos. Un café apoya este trabajo de forma voluntaria.",
    otherTitle: "Ayudar sin pagar",
    otherDescription:
      "Un informe de error o una idea también me ayuda a mejorar TalkCreator.",
    report: "Informar de un error",
    suggest: "Proponer una función",
    contact: "Para otras preguntas:",
  },
  nl: {
    title: "Steunen",
    heading: "Als de app je helpt, trakteer me op een koffie",
    coffee: "Trakteer op koffie",
    external:
      "Deze link opent Buy Me a Coffee in een nieuw tabblad. De aanbieder wordt pas dan benaderd; deze pagina laadt geen donatiewidget.",
    description:
      "TalkCreator blijft gratis, met of zonder bijdrage. Ik onderhoud de app, los fouten op en test hem op verschillende apparaten. Met een koffie steun je dit werk vrijwillig.",
    otherTitle: "Helpen zonder te betalen",
    otherDescription:
      "Een bugmelding of idee helpt me ook om TalkCreator te verbeteren.",
    report: "Een fout melden",
    suggest: "Een functie voorstellen",
    contact: "Voor andere vragen:",
  },
};

export function SupportPage() {
  const { state } = useSession();
  const { locale, t } = useTranslation();
  const c = copy[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(
    typeof document !== "undefined" && document.activeElement instanceof HTMLElement && document.activeElement !== document.body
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
          <ArrowLeft aria-hidden="true" size={16} />
          {t(state ? "content.backToEditor" : "header.start")}
        </Link>
      </div>

      <article className={styles.article} lang={locale}>
        <div className={styles.hero}>
          <Coffee className={styles.icon} aria-hidden="true" size={28} />
          <h1 id="content-title" ref={headingRef} tabIndex={-1}>{c.title}</h1>
          <h2>{c.heading}</h2>
          <a
            className={styles.action}
            href={BUY_ME_A_COFFEE_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Coffee aria-hidden="true" size={20} />
            <span>{c.coffee}</span>
            <ExternalLink aria-hidden="true" size={16} />
            <span className="visually-hidden"> {t("content.opensNewTab")}</span>
          </a>
          <p className={styles.external}>{c.external}</p>
          <p>{c.description}</p>
        </div>

        <section className={styles.other} aria-labelledby="support-other-title">
          <h2 id="support-other-title">{c.otherTitle}</h2>
          <p>{c.otherDescription}</p>
          <div className={styles.links}>
            <a
              href={ERROR_FORM_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>{c.report}</span>
              <ExternalLink aria-hidden="true" size={16} />
              <span className="visually-hidden"> {t("content.opensNewTab")}</span>
            </a>
            <a
              href={FEATURE_FORM_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>{c.suggest}</span>
              <ExternalLink aria-hidden="true" size={16} />
              <span className="visually-hidden"> {t("content.opensNewTab")}</span>
            </a>
          </div>
          <p className={styles.contact}>
            {c.contact} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>
      </article>
    </div>
  );
}
