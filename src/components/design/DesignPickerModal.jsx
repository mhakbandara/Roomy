import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import StatusMessage from "../common/StatusMessage";
import { deleteRoomDesign, listRoomDesignsForUser } from "../../firebase/firestoreService";

function formatTimestamp(ts) {
  const date = ts?.toDate ? ts.toDate() : null;
  if (!date) return "";
  return date.toLocaleString();
}

export default function DesignPickerModal({
  open,
  onClose,
  userId,
  title = "Load design",
  description = "Select a saved design to open it in the editor.",
  onOpenDesign,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [designs, setDesigns] = useState([]);
  const [busyId, setBusyId] = useState(null);

  const emptyState = useMemo(
    () => !loading && !error && designs.length === 0,
    [loading, error, designs.length],
  );

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const list = await listRoomDesignsForUser({ userId });
      setDesigns(list);
    } catch (e) {
      setError(e?.message ?? "Unable to load saved designs.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    refresh();
  }, [open, refresh]);

  async function onDeleteDesign(id) {
    setBusyId(id);
    setError("");
    try {
      await deleteRoomDesign({ designId: id });
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    } catch (e) {
      setError(e?.message ?? "Unable to delete design.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          {userId ? `${designs.length} designs` : "Sign in to load designs."}
        </div>
        <Button size="sm" variant="secondary" onClick={refresh} disabled={!userId || loading}>
          Refresh
        </Button>
      </div>

      {error ? (
        <div className="mt-4">
          <StatusMessage tone="error">{error}</StatusMessage>
        </div>
      ) : null}

      <div className="mt-4 max-h-[420px] overflow-auto space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Loading…
          </div>
        ) : null}

        {designs.map((d) => (
          <div
            key={d.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">
                {d.roomName || "Untitled design"}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {d.roomType} · {d.roomShape} · {d.roomWidth}×{d.roomLength}m
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Updated: {formatTimestamp(d.updatedAt)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="brand"
                onClick={() => onOpenDesign?.(d)}
                disabled={busyId === d.id}
              >
                Open
              </Button>
              <Button
                size="sm"
                variant="dangerOutline"
                onClick={() => onDeleteDesign(d.id)}
                disabled={busyId === d.id}
              >
                {busyId === d.id ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        ))}

        {emptyState ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="text-slate-900 font-semibold">No saved designs yet</div>
            <div className="mt-1 text-sm text-slate-600">
              Save a design from the editor to see it here.
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-end">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}

