import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";
import StatusMessage from "../components/common/StatusMessage";
import DesignPickerModal from "../components/design/DesignPickerModal";
import EditorCanvas from "../components/editor/EditorCanvas";
import EditorTopbar from "../components/editor/EditorTopbar";
import LibrarySidebar from "../components/editor/LibrarySidebar";
import PropertiesPanel from "../components/editor/PropertiesPanel";
import { CheckCircle2 } from "lucide-react";
import {
  createRoomDesign,
  deleteRoomDesign,
  updateRoomDesign,
} from "../firebase/firestoreService";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";
import { serializeDesign } from "../utils/designMapper";
import { deserializeDesign } from "../utils/designMapper";

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID)
    return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function RoomEditorPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const roomSetup = useRoomStore((s) => s.roomSetup);
  const designId = useRoomStore((s) => s.designId);
  const setDesignId = useRoomStore((s) => s.setDesignId);
  const clearDesign = useRoomStore((s) => s.clearDesign);
  const loadDesignIntoEditor = useRoomStore((s) => s.loadDesignIntoEditor);
  const items = useRoomStore((s) => s.items);
  const addItem = useRoomStore((s) => s.addItem);
  const updateItem = useRoomStore((s) => s.updateItem);
  const removeItem = useRoomStore((s) => s.removeItem);
  const selectedItemId = useRoomStore((s) => s.selectedItemId);
  const setSelectedItemId = useRoomStore((s) => s.setSelectedItemId);
  const snapEnabled = useRoomStore((s) => s.snapEnabled);
  const toggleSnapEnabled = useRoomStore((s) => s.toggleSnapEnabled);
  const snapGridSizeMeters = useRoomStore((s) => s.snapGridSizeMeters);
  const gridVisible = useRoomStore((s) => s.gridVisible);
  const toggleGridVisible = useRoomStore((s) => s.toggleGridVisible);

  const [stageScale, setStageScale] = useState(1);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [deleteDesignOpen, setDeleteDesignOpen] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);

  const selectedItem = useMemo(
    () => items.find((i) => i.itemId === selectedItemId) ?? null,
    [items, selectedItemId],
  );

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedItemId) {
        removeItem(selectedItemId);
        setSelectedItemId(null);
        setStatus("Item removed.");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [removeItem, selectedItemId, setSelectedItemId]);

  function onAddCatalogItem(catalogItem) {
    const itemId = createId();
    const item = {
      itemId,
      itemName: catalogItem.name,
      itemSourceId: catalogItem.id,
      x: 0,
      y: 0,
      z: 0,
      width: catalogItem.width / 100,
      depth: catalogItem.depth / 100,
      height: catalogItem.height / 100,
      rotation: 0,
      color: catalogItem.colorOptions?.[0] ?? "#CBD5E1",
      material: catalogItem.defaultMaterial ?? "",
      shading: 0.5,
      image: catalogItem.image,
      colorOptions: catalogItem.colorOptions ?? [],
      materialOptions: catalogItem.materialOptions ?? [],
    };
    addItem(item);
    setSelectedItemId(itemId);
    setStatus("Furniture added to room");
  }

  async function onSaveDesign() {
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

  async function onDeleteDesign() {
    if (!designId) {
      clearDesign();
      setStatus("Design cleared.");
      return;
    }
    try {
      await deleteRoomDesign({ designId });
      clearDesign();
      setStatus("Design deleted.");
      navigate("/dashboard");
    } catch (e) {
      setStatus(e?.message ?? "Unable to delete design.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <EditorTopbar
        viewMode="2d"
        onSwitchTo2D={() => navigate("/editor")}
        onSwitchTo3D={() => navigate("/viewer3d")}
        onSave={onSaveDesign}
        saveDisabled={saving}
        saveLabel={saving ? "Saving…" : "Save"}
        onLoad={() => setLoadOpen(true)}
        onDeleteDesign={() => setDeleteDesignOpen(true)}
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

      <ConfirmDialog
        open={deleteDesignOpen}
        onClose={() => setDeleteDesignOpen(false)}
        tone="danger"
        title={designId ? "Delete this design?" : "Clear this design?"}
        description={
          designId
            ? "This will permanently delete the design from your saved designs."
            : "This will clear the current unsaved design from the editor."
        }
        confirmLabel={designId ? "Delete design" : "Clear design"}
        onConfirm={async () => {
          setDeleteDesignOpen(false);
          await onDeleteDesign();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteItemId)}
        onClose={() => setDeleteItemId(null)}
        tone="danger"
        title="Remove item?"
        description="This will remove the selected furniture item from the room."
        confirmLabel="Remove"
        onConfirm={() => {
          if (!deleteItemId) return;
          removeItem(deleteItemId);
          if (selectedItemId === deleteItemId) setSelectedItemId(null);
          setDeleteItemId(null);
          setStatus("Item removed.");
        }}
      />

      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <LibrarySidebar
            roomType={roomSetup.roomType}
            onAddItem={onAddCatalogItem}
            addedItems={items}
            selectedItemId={selectedItemId}
            onSelectAddedItem={setSelectedItemId}
          />

          <div className="flex-1">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">
                  2D Editor
                </div>
                <div className="flex items-center gap-2">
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
                  <div className="hidden md:block text-xs text-slate-600">
                    Grid {snapGridSizeMeters}m
                  </div>
                </div>
              </div>
              <div className="h-[580px] bg-slate-50">
                <EditorCanvas
                  roomShape={roomSetup.roomShape}
                  roomWidthMeters={roomSetup.roomWidth}
                  roomLengthMeters={roomSetup.roomLength}
                  wallColor={roomSetup.wallColor}
                  floorColor={roomSetup.floorColor}
                  items={items}
                  selectedItemId={selectedItemId}
                  onSelectItemId={setSelectedItemId}
                  onUpdateItem={updateItem}
                  snapGridSizeMeters={snapGridSizeMeters}
                  gridVisible={gridVisible}
                  stageScale={stageScale}
                  onStageScaleChange={setStageScale}
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <StatusMessage tone="success">{status || " "}</StatusMessage>
              </div>
              <Button variant="brand" onClick={() => navigate("/viewer3d")}>
                View in 3D
              </Button>
            </div>
          </div>

          <PropertiesPanel
            selectedItem={selectedItem}
            onUpdate={updateItem}
            onRequestDelete={(id) => setDeleteItemId(id)}
          />
        </div>
      </div>
    </div>
  );
}
