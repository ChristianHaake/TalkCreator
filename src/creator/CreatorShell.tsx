import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import { copyFor, creatorCopy } from './creator-copy';
import type { CreatorLocale } from './creator-copy';
import './creator.css';

interface HeaderProps {
  identity: ReactNode;
  controls?: ReactNode;
  actions?: { label: string; content: ReactNode };
  className?: string;
}

export function CreatorHeader({ identity, controls, actions, className }: HeaderProps) {
  return (
    <header className={className} data-creator-header="">
      <div data-creator-identity="">{identity}</div>
      {controls && <div data-creator-controls="">{controls}</div>}
      {actions && <nav data-creator-actions="" aria-label={actions.label}>{actions.content}</nav>}
    </header>
  );
}

interface LanguageMenuProps<L extends CreatorLocale> {
  value: L;
  languages: readonly L[];
  onChange: (language: L) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  selectClassName?: string;
  label?: string;
  display?: 'name' | 'flag';
  hideLabel?: boolean;
}

export function CreatorLanguageMenu<L extends CreatorLocale>({
  value,
  languages,
  onChange,
  disabled,
  className,
  id,
  selectClassName,
  label,
  display = 'name',
  hideLabel = false,
}: LanguageMenuProps<L>) {
  if (languages.length < 2) return null;
  const resolvedLabel = label ?? copyFor(value).language;
  const srOnlyLabel = hideLabel || display === 'flag';
  return (
    <label data-creator-language="" className={className}>
      <span data-creator-sr-only={srOnlyLabel ? '' : undefined}>{resolvedLabel}</span>
      <select
        id={id}
        className={selectClassName}
        disabled={disabled}
        aria-label={resolvedLabel}
        value={value}
        onChange={event => {
          const selected = languages.find(language => language === event.currentTarget.value);
          if (selected) onChange(selected);
        }}
      >
        {languages.map(language => (
          <option
            key={language}
            value={language}
            lang={language}
            aria-label={creatorCopy[language].name}
          >
            {display === 'flag' ? creatorCopy[language].flag : creatorCopy[language].name}
          </option>
        ))}
      </select>
    </label>
  );
}

interface InfoMenuProps {
  locale?: string;
  label?: string;
  navigationLabel?: string;
  triggerContent?: ReactNode;
  links?: ReactNode;
  children?: ReactNode;
  className?: string;
  panelClassName?: string;
}

export function CreatorInfoMenu({
  locale = 'de',
  label,
  navigationLabel,
  triggerContent,
  links,
  children,
  className,
  panelClassName,
}: InfoMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const copy = copyFor(locale);
  const resolvedLabel = label ?? copy.menu;
  const resolvedNavLabel = navigationLabel ?? copy.infoNavigation;

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      data-creator-menu=""
      className={className}
      onBlur={event => {
        // Safari pointer activation can blur without moving DOM focus.
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        data-creator-menu-trigger=""
        aria-label={resolvedLabel}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen(current => !current)}
      >
        {triggerContent ?? (
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        )}
      </button>
      {open && (
        <div
          id={panelId}
          data-creator-menu-panel=""
          className={panelClassName}
          onClick={event => {
            if ((event.target as Element).closest('a')) setOpen(false);
          }}
        >
          {links && <nav aria-label={resolvedNavLabel}>{links}</nav>}
          {children}
        </div>
      )}
    </div>
  );
}

interface DialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  cancelLabel: string;
  onCancel: () => void;
  actions?: ReactNode;
  className?: string;
  /** Also used for pointer activation in Safari, where clicking a button need not focus it. */
  returnFocus: RefObject<HTMLElement | null>;
  urgent?: boolean;
  closeOnBackdrop?: boolean;
}

// Native modality makes the page inert, but Tab may still move into browser chrome.
function wrapDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
    'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]',
  )).filter(element => element.tabIndex >= 0 && !element.matches(':disabled') &&
    !element.closest('[inert]') && element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible');
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first || !last) return;
  const boundary = event.shiftKey ? first : last;
  if (document.activeElement === boundary) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

export function CreatorDialog({
  open, title, children, cancelLabel, onCancel, actions, className, returnFocus, urgent, closeOnBackdrop = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const target = returnFocus.current ?? document.activeElement;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => {
      dialog.close();
      if (target instanceof HTMLElement && target.isConnected) target.focus();
    };
  }, [open, returnFocus]);
  return (
    <dialog
      ref={dialogRef}
      data-creator-dialog=""
      className={className}
      role={urgent ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      onKeyDown={wrapDialogFocus}
      onClick={event => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return;
        const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
          onCancel();
        }
      }}
      onCancel={event => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {open && <div>{children}</div>}
      <div data-creator-dialog-actions="">
        <button ref={cancelRef} type="button" onClick={onCancel}>{cancelLabel}</button>
        {open && actions}
      </div>
    </dialog>
  );
}

export function CreatorStatus({ children, urgent = false, className, id }: {
  children: ReactNode;
  urgent?: boolean;
  className?: string;
  id?: string;
}) {
  return (
    <div id={id} className={className} role={urgent ? 'alert' : 'status'} aria-atomic="true">
      {children}
    </div>
  );
}

export function CreatorActionBar({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section data-creator-action-bar="" className={className} aria-label={label}>
      <div data-creator-action-bar-inner="">{children}</div>
    </section>
  );
}

interface ActionMenuProps {
  label: string;
  icon?: ReactNode;
  primary?: boolean;
  disabled?: boolean;
  busy?: boolean;
  direction?: 'up' | 'down';
  children: ReactNode;
  className?: string;
  panelClassName?: string;
}

export function CreatorActionMenu({
  label,
  icon,
  primary = false,
  disabled = false,
  busy = false,
  direction = 'up',
  children,
  className,
  panelClassName,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      data-creator-action-menu={direction}
      className={className}
      onBlur={event => {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={label}
        title={label}
        data-creator-action-trigger={primary ? 'primary' : 'secondary'}
        onClick={() => setOpen(current => !current)}
      >
        {icon}
        <span>{label}</span>
      </button>
      {open && (
        <div
          id={panelId}
          data-creator-action-panel=""
          className={panelClassName}
          onClick={event => {
            if ((event.target as Element).closest('button, a')) {
              setOpen(false);
              triggerRef.current?.focus({ preventScroll: true });
            }
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
