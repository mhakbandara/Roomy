import { cn } from "../../utils/cn";

export default function ProgressSteps({
  steps,
  currentKey,
  className,
  accentClassName = "bg-[#143B56] text-white",
}) {
  return (
    <div className={cn("space-y-3 text-sm", className)}>
      {steps.map((s, idx) => {
        const isCurrent = s.key === currentKey;
        const isCompleted = s.completed;
        return (
          <div
            key={s.key}
            className={cn(
              "flex items-center gap-3",
              !isCurrent && !isCompleted ? "opacity-60" : "",
            )}
          >
            <div
              className={cn(
                "h-8 w-8 rounded-full flex items-center justify-center font-medium",
                isCurrent || isCompleted
                  ? accentClassName
                  : "bg-slate-200 text-slate-700",
              )}
            >
              {isCompleted ? "✓" : idx + 1}
            </div>
            <div className="font-medium text-slate-900">{s.label}</div>
          </div>
        );
      })}
    </div>
  );
}
