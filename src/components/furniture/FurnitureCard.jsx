import { cn } from "../../utils/cn";
import Button from "../common/Button";

export default function FurnitureCard({ item, onAdd, className }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-3 hover:bg-slate-50 transition-colors",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
          {item.image ? (
            <img src={item.image} alt="" className="h-full w-full object-contain" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-900 truncate">{item.name}</div>
          <div className="text-xs text-slate-600">
            {item.category} · {item.width}×{item.depth} cm
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => onAdd?.(item)}>
          Add
        </Button>
      </div>
    </div>
  );
}

