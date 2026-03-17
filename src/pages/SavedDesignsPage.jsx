import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import StatusMessage from "../components/common/StatusMessage";
import {
  deleteRoomDesign,
  listRoomDesignsForUser,
} from "../firebase/firestoreService";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";
import { deserializeDesign } from "../utils/designMapper";

function formatTimestamp(ts) {
  const date = ts?.toDate ? ts.toDate() : null;
  if (!date) return "";
  return date.toLocaleString();
}

export default function SavedDesignsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const loadDesignIntoEditor = useRoomStore((s) => s.loadDesignIntoEditor);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [designs, setDesigns] = useState([]);

  const emptyState = useMemo(
    () => !loading && !error && designs.length === 0,
    [loading, error, designs.length],
  );

  const refresh = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError("");
    try {
      const list = await listRoomDesignsForUser({ userId: user.uid });
      setDesigns(list);
    } catch (e) {
      setError(e?.message ?? "Unable to load saved designs.");
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function onOpen(designDoc) {
    const parsed = deserializeDesign(designDoc);
    if (!parsed) return;
    loadDesignIntoEditor({
      designId: designDoc.id,
      roomSetup: parsed.roomSetup,
      items: parsed.items,
    });
    navigate("/editor");
  }

  async function onDelete(designId) {
    setError("");
    try {
      await deleteRoomDesign({ designId });
      setDesigns((prev) => prev.filter((d) => d.id !== designId));
    } catch (e) {
      setError(e?.message ?? "Unable to delete design.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="font-semibold text-slate-900">Roomify</div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={refresh}>
              Refresh
            </Button>
            <Link
              to="/dashboard"
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900">
              Saved Designs
            </div>
            <div className="mt-1 text-slate-600">
              Load, manage, and continue your room projects.
            </div>
          </div>
          <Link to="/room/dimensions">
            <Button variant="brand">Create New Room</Button>
          </Link>
        </div>

        {error ? (
          <div className="mt-6">
            <StatusMessage tone="error">{error}</StatusMessage>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <Card className="p-6">
              <div className="text-slate-900 font-medium">Loading…</div>
              <div className="mt-1 text-sm text-slate-600">
                Fetching your saved designs.
              </div>
            </Card>
          ) : null}

          {designs.map((d) => (
            <Card key={d.id} className="p-6 rounded-2xl">
              <div className="text-slate-900 font-semibold">
                {d.roomName || "Untitled design"}
              </div>
              <div className="mt-1 text-sm text-slate-600">
                {d.roomType} · {d.roomShape}
              </div>
              <div className="mt-2 text-xs text-slate-500">
                Updated: {formatTimestamp(d.updatedAt)}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Button size="sm" variant="brand" onClick={() => onOpen(d)}>
                  Open
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onDelete(d.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {emptyState ? (
          <div className="mt-10">
            <Card className="p-8 text-center">
              <div className="text-slate-900 font-semibold">
                No saved designs yet
              </div>
              <div className="mt-2 text-slate-600">
                Create a room and save your first design.
              </div>
              <div className="mt-5">
                <Link to="/room/dimensions">
                  <Button variant="brand">Start</Button>
                </Link>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
