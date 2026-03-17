import {
  Crosshair,
  Magnet,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "../../utils/cn";

function ToolButton({ icon, label, onClick, className, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "h-10 px-3 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 text-sm text-slate-900 inline-flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none",
        className,
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default function ViewerToolbar({
  onSwitchTo2D,
  onZoomIn,
  onZoomOut,
  onReset,
  onFocusSelected,
  focusDisabled,
  snapEnabled,
  onToggleSnap,
}) {
  return (
    <div className="flex items-center gap-2">
      <ToolButton
        icon={<Search className="h-4 w-4" />}
        label="Switch to 2D"
        onClick={onSwitchTo2D}
        className="bg-[#143B56] text-white border-transparent hover:bg-[#12344B]"
      />
      <ToolButton
        icon={<ZoomIn className="h-4 w-4" />}
        label="Zoom in"
        onClick={onZoomIn}
      />
      <ToolButton
        icon={<ZoomOut className="h-4 w-4" />}
        label="Zoom out"
        onClick={onZoomOut}
      />
      <ToolButton
        icon={<Crosshair className="h-4 w-4" />}
        label="Focus"
        onClick={onFocusSelected}
        disabled={focusDisabled}
      />
      <ToolButton
        icon={<Magnet className="h-4 w-4" />}
        label={snapEnabled ? "Snap on" : "Snap off"}
        onClick={onToggleSnap}
        className={
          snapEnabled
            ? "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
            : ""
        }
      />
      <ToolButton
        icon={<RotateCcw className="h-4 w-4" />}
        label="Reset"
        onClick={onReset}
      />
    </div>
  );
}
