import { cn } from "../../utils/cn";

export default function ColorSwatchPicker({
  label,
  options,
  value,
  onChange,
  columns = 6,
  className,
  swatchClassName,
  selectedClassName = "border-blue-600 ring-2 ring-blue-500/15",
}) {
  return (
    <div className={cn(className)}>
      {label ? (
        <div className="text-sm font-medium text-slate-900">{label}</div>
      ) : null}
      <div
        className={cn("mt-3 grid gap-3")}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const selected = opt === value;
          return (
            <button
              key={opt}
              type="button"
              className={cn(
                "h-10 rounded-2xl border transition-shadow focus-visible:ring-4 outline-none",
                selected
                  ? selectedClassName
                  : "border-slate-200 hover:shadow-sm",
                swatchClassName,
              )}
              style={{ backgroundColor: opt }}
              onClick={() => onChange?.(opt)}
            />
          );
        })}
      </div>
    </div>
  );
}
