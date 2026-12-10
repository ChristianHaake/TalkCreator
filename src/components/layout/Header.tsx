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
              <>
                <Link to="/">{t('header.start')}</Link>
                <Link to="/hilfe">{t('footer.help')}</Link>
                <Link to="/beispiele">{t('footer.examples')}</Link>
                <Link to="/kontakt">{t('footer.contact')}</Link>
                <Link to="/ueber">{t('footer.about')}</Link>
                <Link to="/unterstuetzung">{t('footer.support')}</Link>
                <Link to="/agb">{t('footer.terms')}</Link>
                <Link to="/datenschutz">{t('footer.privacy')}</Link>
                <Link to="/impressum">{t('footer.legal')}</Link>
              </>
            }
          />
        </>
      }
    />
  );
}
