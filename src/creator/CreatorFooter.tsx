import { useId, type ReactNode } from 'react';
import { appsDirectory, copyFor } from './creator-copy';
import './creator.css';

export function MoreAppsLink({ locale }: { locale: string }) {
  // The hint for the new tab is a visually hidden text node referenced through
  // aria-describedby. aria-description is not supported consistently by
  // assistive technology, so it must not be used here. The accessible name of
  // the link stays exactly the visible label.
  const hintId = useId();
  return (
    <>
      <a
        className="creator-more-apps"
        aria-describedby={hintId}
        href={appsDirectory}
        target="_blank"
        rel="noopener noreferrer"
      >
        {copyFor(locale).moreApps}
      </a>
      <span id={hintId} data-creator-sr-only>
        {copyFor(locale).newTab}
      </span>
    </>
  );
}

export interface CreatorFooterProps {
  locale: string;
  navigationLabel: string;
  identity: ReactNode;
  links?: ReactNode;
  actions?: ReactNode;
  className?: string;
  innerClassName?: string;
  navClassName?: string;
}

export function CreatorFooter({
  locale, navigationLabel, identity, links, actions, className, innerClassName, navClassName,
}: CreatorFooterProps) {
  return (
    <footer className={className} data-creator-footer="">
      <div className={innerClassName} data-creator-footer-inner="">
        {identity}
        <nav aria-label={navigationLabel} className={navClassName}>
          {links}
          <MoreAppsLink locale={locale} />
        </nav>
        {actions}
      </div>
    </footer>
  );
}
