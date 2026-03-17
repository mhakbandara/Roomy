import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import StatusMessage from "../components/common/StatusMessage";
import DesignPickerModal from "../components/design/DesignPickerModal";
import ViewerCanvas from "../components/viewer3d/ViewerCanvas";
import ViewerToolbar from "../components/viewer3d/ViewerToolbar";
import ViewerTopbar from "../components/viewer3d/ViewerTopbar";
import ViewerPropertiesPanel from "../components/viewer3d/ViewerPropertiesPanel";
import {
  createRoomDesign,
  updateRoomDesign,
} from "../firebase/firestoreService";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";
import {
  downloadJson,
  deserializeDesign,
  serializeDesign,
} from "../utils/designMapper";

export default function Viewer3DPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const roomSetup = useRoomStore((s) => s.roomSetup);
  const items = useRoomStore((s) => s.items);
  const designId = useRoomStore((s) => s.designId);
  const setDesignId = useRoomStore((s) => s.setDesignId);
  const loadDesignIntoEditor = useRoomStore((s) => s.loadDesignIntoEditor);
  const selectedItemId = useRoomStore((s) => s.selectedItemId);
  const setSelectedItemId = useRoomStore((s) => s.setSelectedItemId);
  const updateItem = useRoomStore((s) => s.updateItem);
  const snapEnabled = useRoomStore((s) => s.snapEnabled);
  const toggleSnapEnabled = useRoomStore((s) => s.toggleSnapEnabled);
  const snapGridSizeMeters = useRoomStore((s) => s.snapGridSizeMeters);
  const controlsRef = useRef(null);
  const [status, setStatus] = useState("Design saved successfully");
  const [saving, setSaving] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);

  const wrapperStyle = useMemo(
    () =>
      "rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden",
    [],
  );

  function zoom(delta) {
    const c = controlsRef.current;
    if (!c) return;
    if (delta > 0) c.dollyIn(1.15);
    else c.dollyOut(1.15);
    c.update();
  }

  function reset() {
    const c = controlsRef.current;
    if (!c) return;
    c.reset();
    c.update();
  }

  function focusSelected() {
    const c = controlsRef.current;
    if (!c || !selectedItemId) return;
    const it = items.find((x) => x.itemId === selectedItemId);
    if (!it) return;

    const target = new THREE.Vector3(it.x ?? 0, 0.8, it.y ?? 0);
    const camera = c.object;
    const prevTarget = c.target.clone();
    const dist = camera.position.distanceTo(prevTarget);
    const dir = camera.position.clone().sub(prevTarget).normalize();

    c.target.copy(target);
    camera.position.copy(target.clone().add(dir.multiplyScalar(dist)));
    c.update();
  }

  async function onSave() {
    if (saving) return;
    if (!user?.uid) {
      setStatus("Please sign in to save designs.");
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      const payload = serializeDesign({ roomSetup, items });
      if (designId) {
        await updateRoomDesign({ designId, design: payload });
        setStatus("Design saved successfully");
      } else {
        const newId = await createRoomDesign({
          userId: user.uid,
          design: payload,
        });
        setDesignId(newId);
        setStatus("Design saved successfully");
      }
    } catch (e) {
      setStatus(e?.message ?? "Unable to save design.");
    } finally {
      setSaving(false);
    }
  }

  function onExport() {
    const payload = serializeDesign({ roomSetup, items });
    const file = `${(payload.roomName || "roomify_design").replaceAll(" ", "_")}.json`;
    downloadJson(file, { id: designId ?? null, ...payload });
    setStatus("Design exported");
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <ViewerTopbar
        viewMode="3d"
        onSwitchTo2D={() => navigate("/editor")}
        onSwitchTo3D={() => navigate("/viewer3d")}
        onSave={onSave}
        saveDisabled={saving}
        saveLabel={saving ? "Saving…" : "Save"}
        onLoad={() => setLoadOpen(true)}
        onEdit={() => navigate("/editor")}
        onExport={onExport}
      />

      <DesignPickerModal
        open={loadOpen}
        onClose={() => setLoadOpen(false)}
        userId={user?.uid}
        onOpenDesign={(designDoc) => {
          const parsed = deserializeDesign(designDoc);
          if (!parsed) return;
          loadDesignIntoEditor({
            designId: designDoc.id,
            roomSetup: parsed.roomSetup,
            items: parsed.items,
          });
          setLoadOpen(false);
          setStatus("Design loaded.");
        }}
      />

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <div
            className={wrapperStyle}
            style={{ width: 980, maxWidth: "100%" }}
          >
            <div className="px-5 py-4 flex items-center justify-between">
              <ViewerToolbar
                onSwitchTo2D={() => navigate("/editor")}
                onZoomIn={() => zoom(1)}
                onZoomOut={() => zoom(-1)}
                onFocusSelected={focusSelected}
                focusDisabled={!selectedItemId}
                snapEnabled={snapEnabled}
                onToggleSnap={toggleSnapEnabled}
                onReset={reset}
              />
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-600">
                Drag to move · Alt+drag to rotate · Grid {snapGridSizeMeters}m
              </div>
            </div>

            <div className="h-[600px] bg-slate-50">
              <ViewerCanvas
                roomSetup={roomSetup}
                items={items}
                selectedItemId={selectedItemId}
                onSelectItemId={setSelectedItemId}
                onUpdateItem={updateItem}
                onControlsReady={(c) => {
                  controlsRef.current = c;
                }}
              />
            </div>
          </div>

          <ViewerPropertiesPanel
            selectedItem={
              items.find((i) => i.itemId === selectedItemId) ?? null
            }
            onUpdate={updateItem}
          />
        </div>

        <div className="mt-5 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald-300 text-emerald-700 text-xs">
            ✓
          </span>
          <StatusMessage tone="success">{status}</StatusMessage>
        </div>
      </div>
    </div>
  );
}
