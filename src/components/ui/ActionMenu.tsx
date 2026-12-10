import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./ActionMenu.module.css";

type Props = {
  /** Visible trigger label; also the accessible name of the disclosure. */
  label: string;
  icon?: ReactNode;
  /** Primary actions use the action-orange treatment of the family shell. */
  primary?: boolean;
  disabled?: boolean;
  /** Panels open downwards by default so they stay inside the viewport. */
  direction?: "up" | "down";
  /** Alignment of the panel relative to the trigger. */
  align?: "start" | "end";
  /** Hook for stable test selectors. */
  testId?: string;
  children: (close: () => void) => ReactNode;
};

/**
 * Disclosure menu for the project action bar: a 44x44 trigger with a
 * programmatic expanded state and a panel that closes on Escape, an outside
 * pointer press or when the focus leaves the menu.
 */
export function ActionMenu({
  label,
  icon,
  primary = false,
  disabled = false,
  direction = "down",
  align = "end",
  testId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || !rootRef.current?.contains(target)) {
        // A dialog above the menu keeps the menu open so that the dialog can
        // hand the focus back to its trigger.
        if (target instanceof Element && target.closest('dialog, [role="dialog"]')) return;
        setOpen(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // A modal dialog handles Escape itself. Preventing the default here
      // would swallow the native cancel event of the dialog.
      if (event.target instanceof Element && event.target.closest('dialog, [role="dialog"]')) return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={styles.menu}
      data-direction={direction}
      data-align={align}
      onBlur={(event) => {
        // Safari pointer activation can blur without moving DOM focus.
        const next = event.relatedTarget as Node | null;
        if (!next || event.currentTarget.contains(next)) return;
        // A dialog that took the focus keeps the menu open so that the
        // dialog can hand the focus back to its trigger.
        if (next instanceof Element && next.closest('dialog, [role="dialog"]')) return;
        setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={primary ? styles.primaryTrigger : styles.secondaryTrigger}
        data-testid={testId}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        title={label}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        {icon}
        <span className={styles.triggerLabel}>{label}</span>
      </button>
      {open && (
        <div
          id={panelId}
          className={styles.panel}
          onClick={(event) => {
            // Buttons close the panel themselves so that a destructive item
            // can keep its trigger mounted while a confirmation dialog opens.
            if ((event.target as Element).closest("a")) {
              setOpen(false);
              triggerRef.current?.focus({ preventScroll: true });
            }
          }}
        >
          {children(() => {
            setOpen(false);
            triggerRef.current?.focus({ preventScroll: true });
          })}
        </div>
      )}
    </div>
  );
}
