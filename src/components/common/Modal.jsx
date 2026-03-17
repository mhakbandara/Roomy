import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
  contentClassName,
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={cn("fixed inset-0 z-50", className)}>
      <div
        className="absolute inset-0 bg-slate-900/40"
        onMouseDown={() => onClose?.()}
      />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div
          className={cn(
            "w-full max-w-xl rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.25)] overflow-hidden",
            contentClassName,
          )}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
            <div className="min-w-0">
              {title ? (
                <div className="text-lg font-semibold tracking-tight text-slate-900">
                  {title}
                </div>
              ) : null}
              {description ? (
                <div className="mt-1 text-sm text-slate-600">{description}</div>
              ) : null}
            </div>
            <button
              type="button"
              className="h-9 w-9 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600"
              onClick={() => onClose?.()}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

