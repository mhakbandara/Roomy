import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import GlobalStylesPage from "./pages/GlobalStylesPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import RoomDimensionsPage from "./pages/RoomDimensionsPage";
import RoomReviewPage from "./pages/RoomReviewPage";
import RoomEditorPage from "./pages/RoomEditorPage";
import SavedDesignsPage from "./pages/SavedDesignsPage";
import SettingsPage from "./pages/SettingsPage";
import Viewer3DPage from "./pages/Viewer3DPage";
import { useAuthStore } from "./store/authStore";

export default function App() {
  const startAuthListener = useAuthStore((s) => s.startAuthListener);

  useEffect(() => {
    const unsubscribe = startAuthListener();
    return () => unsubscribe?.();
  }, [startAuthListener]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/room/dimensions" element={<RoomDimensionsPage />} />
        <Route path="/room/styles" element={<GlobalStylesPage />} />
        <Route path="/room/review" element={<RoomReviewPage />} />
        <Route path="/editor" element={<RoomEditorPage />} />
        <Route path="/viewer3d" element={<Viewer3DPage />} />
        <Route path="/saved" element={<SavedDesignsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route
        path="*"
        element={
          <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 text-center">
              <div className="text-slate-900 font-medium">Page not found</div>
              <div className="mt-1 text-sm text-slate-600">
                This route does not exist.
              </div>
            </div>
          </div>
        }
      />
    </Routes>
  );
}
