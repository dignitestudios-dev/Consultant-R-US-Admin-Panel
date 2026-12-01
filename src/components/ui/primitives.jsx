import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Inbox, Loader2, X } from "lucide-react";

/** Page title block with optional description and right-aligned actions. */
export const PageHeader = ({ title, description, actions, back }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      {back}
      <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {actions && (
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>
    )}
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
  suspended: "bg-destructive/15 text-destructive",
  expired: "bg-destructive/15 text-destructive",
  pending: "bg-gold/15 text-gold",
  none: "bg-secondary text-muted-foreground",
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

/** Shared server-side pagination bar with page size selector (10, 20, 50). */
export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 20,
  onPageChange,
  onLimitChange,
}) => {
  const safeCurrent = Math.max(1, Number(currentPage) || 1);
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);

  if (safeTotalPages <= 1 && !onLimitChange && !totalItems) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, safeCurrent - Math.floor(maxVisible / 2));
    let end = Math.min(safeTotalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        {totalItems > 0 && (
          <span>
            Showing page <strong className="text-foreground">{safeCurrent}</strong> of{" "}
            <strong className="text-foreground">{safeTotalPages}</strong> ({totalItems} total)
          </span>
        )}
        {onLimitChange && (
          <label className="inline-flex items-center gap-2">
            <span>Rows:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-sm text-foreground focus:border-gold focus:outline-none"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {safeTotalPages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange?.(safeCurrent - 1)}
            disabled={safeCurrent <= 1}
            className="btn-outline btn-sm size-9 !px-0"
            aria-label="Previous Page"
          >
            <ChevronLeft className="size-4" />
          </button>
          {getPageNumbers().map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange?.(pageNum)}
              aria-current={safeCurrent === pageNum ? "page" : undefined}
              className={`${
                safeCurrent === pageNum ? "btn-gold" : "btn-outline"
              } btn-sm min-w-9 !px-3`}
            >
              {pageNum}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPageChange?.(safeCurrent + 1)}
            disabled={safeCurrent >= safeTotalPages}
            className="btn-outline btn-sm size-9 !px-0"
            aria-label="Next Page"
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

/** Styled custom dropdown matching the dark/gold UI theme. */
export const SelectDropdown = ({
  id,
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  disabled = false,
  ariaLabel,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`input flex w-full items-center justify-between gap-2 text-left ${
          open ? "border-gold ring-2 ring-gold/30" : ""
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selected?.icon && <span className="flex-none text-gold">{selected.icon}</span>}
          <span className={selected ? "truncate text-foreground" : "truncate text-muted-foreground/70"}>
            {selected?.label || placeholder}
          </span>
        </span>
        <ChevronDown
          className={`size-4 flex-none text-muted-foreground transition-transform duration-150 ${
            open ? "rotate-180 text-gold" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-auto rounded-xl border border-border bg-popover p-1.5 shadow-2xl"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    isSelected
                      ? "bg-gold/15 text-gold"
                      : "text-foreground/90 hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5 truncate">
                    {opt.icon && (
                      <span className={isSelected ? "text-gold" : "text-muted-foreground"}>
                        {opt.icon}
                      </span>
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && <Check className="size-4 flex-none text-gold" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
