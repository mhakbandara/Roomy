import { cn } from "../../utils/cn";

const variantClasses = {
  primary:
    "bg-gradient-to-r from-slate-900 to-slate-700 text-white hover:from-slate-800 hover:to-slate-700 focus-visible:ring-slate-900/15",
  brand:
    "bg-gradient-to-r from-[#143B56] to-[#2B5C7E] text-white hover:from-[#12344B] hover:to-[#27536F] focus-visible:ring-[#143B56]/20",
  secondary:
    "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 focus-visible:ring-slate-900/10",
  ghost:
    "bg-transparent text-slate-900 hover:bg-slate-100 focus-visible:ring-slate-900/10",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600/20",
  dangerOutline:
    "bg-white text-red-600 border border-red-200 hover:bg-red-50 focus-visible:ring-red-600/15",
};

const sizeClasses = {
  sm: "h-9 px-3 text-sm rounded-xl",
  md: "h-10 px-4 text-sm rounded-xl",
  lg: "h-11 px-5 text-sm rounded-2xl",
};

export default function Button({
  className,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  children,
  ...props
}) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors outline-none focus-visible:ring-4 disabled:opacity-50 disabled:pointer-events-none",
        sizeClasses[size] ?? sizeClasses.md,
        variantClasses[variant] ?? variantClasses.primary,
        className,
      )}
    >
      {leftIcon ? <span className="inline-flex">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? <span className="inline-flex">{rightIcon}</span> : null}
    </button>
  );
}
