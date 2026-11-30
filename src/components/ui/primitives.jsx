import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Inbox, Loader2, X } from "lucide-react";

/** Page title block with optional description and right-aligned actions. */
export const PageHeader = ({ title, description, actions, back }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      {back}
      <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const Card = ({ className = "", children, ...rest }) => (
  <div className={`surface ${className}`} {...rest}>
    {children}
  </div>
);

export const Spinner = ({ className = "size-4" }) => (
  <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />
);

export const SkeletonBlock = ({ className = "" }) => (
  <div className={`animate-pulse rounded-md bg-secondary ${className}`} />
);

const STATUS_STYLES = {
  approved: "bg-success/15 text-success",
  active: "bg-success/15 text-success",
  rejected: "bg-destructive/15 text-destructive",
  pending: "bg-gold/15 text-gold",
};

export const StatusBadge = ({ status }) => {
  const key = String(status ?? "").toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
        STATUS_STYLES[key] ?? "bg-secondary text-muted-foreground"
      }`}
    >
      {status || "unknown"}
    </span>
  );
};

const initialsOf = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** Round avatar; falls back to initials when there is no image or it fails to load. */
export const Avatar = ({ src, name, className = "size-10", textClass = "text-sm" }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name || "Avatar"}
        onError={() => setFailed(true)}
        className={`${className} flex-none rounded-full border border-border object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${className} ${textClass} grid flex-none place-items-center rounded-full border border-border bg-secondary font-bold text-gold`}
    >
      {initialsOf(name) || "?"}
    </span>
  );
};

export const EmptyState = ({ title, message }) => (
  <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
    <span className="grid size-12 place-items-center rounded-full bg-gold-soft text-gold">
      <Inbox className="size-6" aria-hidden="true" />
    </span>
    <p className="font-bold">{title}</p>
    {message && <p className="max-w-sm text-sm text-muted-foreground">{message}</p>}
  </div>
);

/** Modal dialog: Escape closes it (unless busy); the overlay only closes when `dismissOnOverlay`. */
export const Modal = ({
  open,
  onClose,
  title,
  children,
  busy = false,
  dismissOnOverlay = false,
  size = "max-w-md",
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !busy && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (dismissOnOverlay && !busy && e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${size} rounded-xl border border-border bg-popover p-6 shadow-2xl`}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-50"
        >
          <X className="size-4" />
        </button>
        <h2 className="pr-8 text-xl font-extrabold tracking-tight">{title}</h2>
        <div className="mt-3">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

/** Label / value pair used on detail pages. */
export const Fact = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
    <div className="mt-1 break-words text-sm font-semibold">{children}</div>
  </div>
);
