import { Link } from 'react-router';
import { Check } from 'lucide-react';
import styles from './Header.module.css';
import { useTranslation } from '../../i18n';
import { CreatorHeader, CreatorInfoMenu, CreatorLanguageMenu } from '../../creator/CreatorShell';
import type { Locale } from '../../domain/types';

const languages: readonly Locale[] = ['de', 'en', 'fr', 'es', 'nl'];

export function Header() {
  const { t, locale, setLocale } = useTranslation();

  return (
    <CreatorHeader
      className={styles.header}
      identity={
        <Link to="/" id="app-home-link" className={styles.logo}>
          <img
            src="/brand/talkcreator-logo-wide.png"
            alt={t('app.title')}
            className={styles.logoImage}
            width="680"
            height="298"
          />
        </Link>
      }
      controls={
        <>
          <div className={styles.privacyIndicator} title={t('footer.localData')}>
            <Check size={16} aria-hidden="true" />
            <span>{t('footer.localDataShort')}</span>
          </div>
          <CreatorLanguageMenu
            className={styles.languageControl}
            selectClassName={styles.languageSelect}
            display="flag"
            label={t('header.languageSelect')}
            languages={languages}
            value={locale}
            onChange={setLocale}
          />
          <CreatorInfoMenu
            className={styles.menu}
            panelClassName={styles.menuPanel}
            locale={locale}
            label={t('header.menu')}
            navigationLabel={t('header.navigation')}
            links={
              <HeaderNavigation />
            }
          />
        </>
      }
    />
  );
}

// Used by both the app and build-time reading pages so ordering cannot drift.
export function HeaderNavigation({ readingLocale }: { readingLocale?: Locale }) {
  const { t } = useTranslation();
  const translated = ['hilfe', 'beispiele', 'ueber', 'unterstuetzung'];
  const href = (path: string) => readingLocale && readingLocale !== 'de' && translated.includes(path.slice(1))
    ? `/${readingLocale}${path}` : path;
  return (
    <>
      <Link to={href('/hilfe')}>{t('footer.help')}</Link>
      <Link to={href('/beispiele')}>{t('footer.examples')}</Link>
      <Link to={href('/ueber')}>{t('footer.about')}</Link>
      <Link to={href('/kontakt')}>{t('footer.contact')}</Link>
      <Link to={href('/unterstuetzung')}>{t('footer.support')}</Link>
      <div className={styles.legal}>
        <Link to={href('/agb')}>{t('footer.terms')}</Link>
        <Link to={href('/datenschutz')}>{t('footer.privacy')}</Link>
        <Link to={href('/impressum')}>{t('footer.legal')}</Link>
      </div>
    </>
  );
}
