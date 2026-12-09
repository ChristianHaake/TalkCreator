import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { Check, ExternalLink, Menu, X } from 'lucide-react';
import styles from './Header.module.css';
import { useTranslation } from '../../i18n';
import type { Locale } from '../../domain/types';

const languages: Record<Locale, { flag: string; name: string }> = {
  de: { flag: '🇩🇪', name: 'Deutsch' },
  en: { flag: '🇬🇧', name: 'English' },
  fr: { flag: '🇫🇷', name: 'Français' },
  es: { flag: '🇪🇸', name: 'Español' },
  nl: { flag: '🇳🇱', name: 'Nederlands' },
};

export function Header() {
  const { t, locale, setLocale } = useTranslation();
  const location = useLocation();
  const menuRef = useRef<HTMLDetailsElement>(null);

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  useEffect(closeMenu, [location]);

  useEffect(() => {
    function dismiss(event: PointerEvent | KeyboardEvent) {
      const menu = menuRef.current;
      if (!menu?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        menu.open = false;
        menu.querySelector('summary')?.focus();
      } else if (event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link to="/" id="app-home-link" className={styles.logo}>
            <img
              src="/brand/talkcreator-logo-wide.png"
              alt={t('app.title')}
              className={styles.logoImage}
              width="680"
              height="298"
            />
          </Link>
        </div>
        <div className={styles.controls}>
          <div className={styles.privacyIndicator} title={t('footer.localData')}>
            <Check size={16} aria-hidden="true" />
            <span>{t('footer.localDataShort')}</span>
          </div>
          <label className={styles.languageControl}>
            {/* The visible label text is hidden from the accessibility tree so
                that screen readers announce the language once, as the name of
                the select. */}
            <span aria-hidden="true" className="visually-hidden">{t('header.languageSelect')}</span>
            <select
              className={styles.languageSelect}
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
              aria-label={t('header.languageSelect')}
            >
              {(Object.keys(languages) as Locale[]).map((code) => (
                <option key={code} value={code} lang={code} aria-label={languages[code].name}>
                  {languages[code].flag}
                </option>
              ))}
            </select>
          </label>
          <details className={styles.menu} ref={menuRef} onBlur={(event) => {
            // Safari pointer activation can blur without moving DOM focus.
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
          }}>
            <summary aria-label={t('header.menu')}>
              <Menu className={styles.openIcon} aria-hidden="true" size={22} />
              <X className={styles.closeIcon} aria-hidden="true" size={22} />
            </summary>
            <nav aria-label={t('header.navigation')} onClick={(event) => {
              if ((event.target as Element).closest('a')) {
                closeMenu();
                menuRef.current?.querySelector('summary')?.focus();
              }
            }}>
              <Link to="/">{t('header.start')}</Link>
              <Link to="/hilfe">{t('footer.help')}</Link>
              <Link to="/beispiele">{t('footer.examples')}</Link>
              <Link to="/kontakt">{t('footer.contact')}</Link>
              <Link to="/ueber">{t('footer.about')}</Link>
              <Link to="/unterstuetzung">{t('footer.support')}</Link>
              <Link to="/agb">{t('footer.terms')}</Link>
              <Link to="/datenschutz">{t('footer.privacy')}</Link>
              <Link to="/impressum">{t('footer.legal')}</Link>
              <a href="https://haak3.de/apps-fur-die-schule/" target="_blank" rel="noopener noreferrer">
                <span>{t('footer.moreApps')}</span>
                <ExternalLink size={16} aria-hidden="true" />
                <span className="visually-hidden"> {t('content.opensNewTab')}</span>
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
