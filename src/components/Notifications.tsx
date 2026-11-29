import type { Notice } from "../lib";
import { cn } from "../utils/cn";
import { BellIcon } from "./Icons";
import { SlideOver } from "./Modal";

export function Notifications({
  open,
  onClose,
  notices,
}: {
  open: boolean;
  onClose: () => void;
  notices: Notice[];
}) {
  return (
    <SlideOver open={open} onClose={onClose} title="Notifications">
      {notices.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">You're all caught up.</p>
      ) : (
        <ul className="space-y-2.5 p-4">
          {notices.map((n) => (
            <li
              key={n.id}
              className={cn(
                "flex gap-3 rounded-xl border bg-white p-4",
                n.fresh ? "border-emerald-200" : "border-slate-200",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  n.fresh ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500",
                )}
              >
                <BellIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-400">{n.time}</p>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{n.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SlideOver>
  );
}
