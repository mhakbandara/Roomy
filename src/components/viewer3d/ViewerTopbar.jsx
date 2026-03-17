import { CircleUserRound } from "lucide-react";
import Button from "../common/Button";

export default function ViewerTopbar({
  viewMode = "3d",
  onSwitchTo2D,
  onSwitchTo3D,
  onSave,
  saveDisabled,
  saveLabel = "Save",
  onLoad,
  onEdit,
  onExport,
}) {
  return (
    <div className="h-14 border-b border-slate-200 bg-white flex items-center">
      <div className="mx-auto max-w-7xl w-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="font-semibold text-slate-900 tracking-tight">
            Roomify
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={onSwitchTo2D}
                className={[
                  "inline-flex items-center justify-center px-3 h-8 rounded-xl font-medium transition-colors",
                  viewMode === "2d"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-blue-700 hover:bg-white hover:shadow-sm",
                ].join(" ")}
              >
                2D View
              </button>
              <button
                type="button"
                onClick={onSwitchTo3D}
                className={[
                  "inline-flex items-center justify-center px-3 h-8 rounded-xl font-medium transition-colors",
                  viewMode === "3d"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-blue-700 hover:bg-white hover:shadow-sm",
                ].join(" ")}
              >
                Switch to 3D
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="brand" onClick={onSave} disabled={saveDisabled}>
            {saveLabel}
          </Button>
          <Button size="sm" variant="secondary" onClick={onLoad}>
            Load
          </Button>
          <Button size="sm" variant="secondary" onClick={onEdit}>
            Edit
          </Button>
          <Button size="sm" variant="secondary" onClick={onExport}>
            Export Design
          </Button>
          <CircleUserRound className="ml-2 h-8 w-8 text-slate-600" />
          <button
            type="button"
            onClick={onSwitchTo2D}
            className="ml-2 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
          >
            Switch to 2D
          </button>
        </div>
      </div>
    </div>
  );
}
