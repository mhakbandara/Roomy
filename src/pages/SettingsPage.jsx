import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Navbar from "../components/layout/Navbar";
import {
  firebaseApp,
  firebaseAuth,
  firebaseConfigured,
  firestoreDb,
} from "../firebase/config";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const snapEnabled = useRoomStore((s) => s.snapEnabled);
  const toggleSnapEnabled = useRoomStore((s) => s.toggleSnapEnabled);
  const gridVisible = useRoomStore((s) => s.gridVisible);
  const toggleGridVisible = useRoomStore((s) => s.toggleGridVisible);
  const snapGridSizeMeters = useRoomStore((s) => s.snapGridSizeMeters);
  const setSnapGridSizeMeters = useRoomStore((s) => s.setSnapGridSizeMeters);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        links={[
          { to: "/dashboard", label: "Home" },
          { to: "/saved", label: "Saved" },
          { to: "/settings", label: "Settings" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900">
              Settings
            </div>
            <div className="mt-1 text-slate-600">
              Manage account and editor preferences.
            </div>
          </div>
          <Link to="/dashboard">
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-6 rounded-2xl">
            <div className="text-sm font-semibold text-slate-900">Account</div>
            <div className="mt-3 text-sm text-slate-700">
              <div>
                <span className="text-slate-500">Email:</span>{" "}
                <span className="font-medium text-slate-900">
                  {user?.email ?? "—"}
                </span>
              </div>
              <div className="mt-2">
                <span className="text-slate-500">User ID:</span>{" "}
                <span className="font-medium text-slate-900">
                  {user?.uid ?? "—"}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6 rounded-2xl">
            <div className="text-sm font-semibold text-slate-900">
              Editor Preferences
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={snapEnabled ? "brand" : "secondary"}
                onClick={toggleSnapEnabled}
              >
                Snap: {snapEnabled ? "On" : "Off"}
              </Button>
              <Button
                size="sm"
                variant={gridVisible ? "secondary" : "ghost"}
                onClick={toggleGridVisible}
              >
                Grid: {gridVisible ? "On" : "Off"}
              </Button>
            </div>

            <div className="mt-5">
              <div className="text-sm font-medium text-slate-800">
                Grid size
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {[0.1, 0.25, 0.5].map((v) => (
                  <Button
                    key={v}
                    size="sm"
                    variant={snapGridSizeMeters === v ? "brand" : "secondary"}
                    onClick={() => setSnapGridSizeMeters(v)}
                  >
                    {v}m
                  </Button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6 rounded-2xl lg:col-span-2">
            <div className="text-sm font-semibold text-slate-900">
              Firebase Status
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-600">Configured</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {firebaseConfigured ? "Yes" : "No"}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-600">App</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {firebaseApp ? "Ready" : "Missing"}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-600">Auth</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {firebaseAuth ? "Ready" : "Missing"}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-600">Firestore</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {firestoreDb ? "Ready" : "Missing"}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
