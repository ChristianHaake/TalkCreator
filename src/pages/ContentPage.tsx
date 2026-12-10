import { useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { useParams, Link, useSearchParams } from "react-router";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ExternalLink } from "lucide-react";
import styles from "./ContentPage.module.css";
import { useTranslation } from "../i18n";
import { useSession } from "../shared/SessionProvider";
import type { Locale } from "../domain/types";
import { legalPageIds, resolveContentPage, type ContentPageId } from "./contentPages";

const locales: Locale[] = ["de", "en", "fr", "es", "nl"];

function ContentLink({ href, children, node: _node, ...props }: ComponentProps<"a"> & { node?: unknown }) {
  const { t } = useTranslation();
  const external = href?.startsWith("https://") || href?.startsWith("http://");
  return (
    <a {...props} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {children}
      {external && <>
        <ExternalLink aria-hidden="true" className={styles.externalIcon} size={14} />
        <span className="visually-hidden"> {t("content.opensNewTab")}</span>
      </>}
    </a>
  );
}

export function ContentPage() {
  const { state } = useSession();
  const { pageId } = useParams<{ pageId: string }>();
  const { locale, t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedLanguage = searchParams.get("lang");
  const isLegalPage = pageId !== undefined && legalPageIds.has(pageId as ContentPageId);
  const contentLocale: Locale =
    isLegalPage && locales.includes(requestedLanguage as Locale)
      ? (requestedLanguage as Locale)
      : locale;
  const previousLocale = useRef(locale);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(
    document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : null,
  );
  const [content, setContent] = useState<string>("");
  const [contentLanguage, setContentLanguage] = useState<Locale>(contentLocale);
  const [isGermanFallback, setIsGermanFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      setLoading(true);
      setError(false);
      setIsGermanFallback(false);
      setContentLanguage(contentLocale);

      const resolvedPage = resolveContentPage(pageId, contentLocale);
      if (!resolvedPage) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const text = await resolvedPage.load();
        if (cancelled) return;
        setContent(text);
        setContentLanguage(resolvedPage.language);
        setIsGermanFallback(resolvedPage.isGermanFallback);
      } catch {
        if (cancelled) return;
        setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadContent();

    return () => {
      cancelled = true;
    };
  }, [contentLocale, pageId]);

  useEffect(() => {
    if (!loading) (headingRef.current ?? articleRef.current)?.focus();
  }, [loading, pageId]);

  // The legal drafts await approval and must stay out of the index.
  useEffect(() => {
    if (!isLegalPage) return;
    const meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    meta.setAttribute("content", "noindex, follow");
    document.head.append(meta);
    return () => {
      meta.remove();
    };
  }, [isLegalPage]);

  // An explicit request for the German version applies until the reader picks
  // another interface language; then the page follows that language again.
  useEffect(() => {
    if (previousLocale.current === locale) return;
    previousLocale.current = locale;
    if (!searchParams.has("lang")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("lang");
    setSearchParams(next, { replace: true });
  }, [locale, searchParams, setSearchParams]);

  const restoreFocusAfterReturn = () => {
    const previousTarget = returnFocusRef.current;
    window.setTimeout(() => {
      if (previousTarget?.isConnected) previousTarget.focus();
      else document.getElementById("app-home-link")?.focus();
    }, 0);
  };

  const showsTranslatedLegalText = isLegalPage && !isGermanFallback && contentLanguage !== "de";

  return (
    <div className={styles.container}>
      <div className={styles.backLink}>
        <Link to={state ? "/plan" : "/"} onClick={restoreFocusAfterReturn}>
          <ArrowLeft size={16} />
          {t(state ? "content.backToEditor" : "header.start")}
        </Link>
      </div>

      <article ref={articleRef} className={styles.article} lang={contentLanguage} tabIndex={-1}>
        {loading && <p>{t("content.loading")}</p>}
        {error && (
          <div>
            <h1 ref={headingRef} tabIndex={-1}>{t("content.notFoundTitle")}</h1>
            <p>{t("content.notFoundBody")}</p>
          </div>
        )}
        {!loading && !error && (
          <>
            {isGermanFallback && (
              <p className={styles.languageNotice} lang={locale}>
                {t("content.germanOnlyNotice")}
              </p>
            )}
            {showsTranslatedLegalText && (
              <p className={styles.languageNotice} lang={locale}>
                {t("content.aiTranslationNotice")}{" "}
                <Link to={`/${pageId}?lang=de`}>{t("content.germanVersionLink")}</Link>
              </p>
            )}
            <ReactMarkdown components={{
              a: ContentLink,
              h1: ({ node: _node, ...props }) => <h1 {...props} ref={headingRef} tabIndex={-1} />,
            }}>{content}</ReactMarkdown>
          </>
        )}
      </article>
    </div>
  );
}
