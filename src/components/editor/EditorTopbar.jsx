import { Link } from "react-router-dom";
import { CircleUserRound } from "lucide-react";
import Button from "../common/Button";

export default function EditorTopbar({
  viewMode = "2d",
  onSwitchTo2D,
  onSwitchTo3D,
  onSave,
  saveDisabled,
  saveLabel = "Save",
  onLoad,
  onDeleteDesign,
}) {
  return (
    <div className="h-14 border-b border-slate-200 bg-white flex items-center">
      <div className="mx-auto max-w-7xl w-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="font-semibold text-slate-900 tracking-tight">
            Roomify
          </div>
          <nav className="hidden md:flex items-center gap-5 text-sm text-slate-600">
            <Link className="hover:text-slate-900" to="/dashboard">
              Dashboard
            </Link>
            <span className="text-slate-900 font-medium">Library</span>
            <Link className="hover:text-slate-900" to="/saved">
              Saved
            </Link>
            <Link className="hover:text-slate-900" to="/settings">
              Settings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="brand" onClick={onSave} disabled={saveDisabled}>
            {saveLabel}
          </Button>
          <Button size="sm" variant="secondary" onClick={onLoad}>
            Load
          </Button>
          <Button size="sm" variant="secondary">
            Edit
          </Button>
          <Button size="sm" variant="dangerOutline" onClick={onDeleteDesign}>
            Delete Design
          </Button>
          <div className="ml-2 hidden md:flex items-center gap-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                className={[
                  "inline-flex items-center justify-center px-3 h-8 rounded-xl font-medium transition-colors",
                  viewMode === "2d"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-blue-700 hover:bg-white hover:shadow-sm",
                ].join(" ")}
                type="button"
                onClick={onSwitchTo2D}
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
          <CircleUserRound className="ml-2 h-8 w-8 text-slate-600" />
        </div>
      </div>
    </div>
  );
}
