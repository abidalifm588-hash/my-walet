import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { XIcon } from "./Icons";

interface ModalProps {
  title?: string;
  onClose?: () => void; // omit to make the modal non-dismissable
  children: ReactNode;
  wide?: boolean;
}

export function Modal({ title, onClose, children, wide }: ModalProps) {
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl",
          wide ? "sm:max-w-lg" : "sm:max-w-md",
        )}
      >
        {(title || onClose) && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
            {onClose && (
              <button
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 -mt-1 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <XIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

interface PromptProps {
  title: string;
  description: string;
  label: string;
  type?: "password" | "text";
  inputMode?: "numeric" | "text";
  submitLabel?: string;
  /** return an error message to show, or null when accepted */
  onSubmit: (value: string) => string | null;
  onClose: () => void;
}

export function PromptModal({
  title,
  description,
  label,
  type = "password",
  inputMode = "text",
  submitLabel = "Continue",
  onSubmit,
  onClose,
}: PromptProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Modal title={title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const err = onSubmit(value.trim());
          if (err) {
            setError(err);
            setValue("");
          }
        }}
      >
        <p className="text-sm leading-relaxed text-slate-500">{description}</p>
        <label className="mt-4 block text-sm font-medium text-slate-700">{label}</label>
        <input
          autoFocus
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={!value} className="btn-primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

interface SlideOverProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function SlideOver({ open, onClose, title, children }: SlideOverProps) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-40 transition-[visibility] duration-300",
        open ? "visible" : "invisible",
      )}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-slate-900/30 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <aside
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-slate-50 shadow-2xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </aside>
    </div>
  );
}
