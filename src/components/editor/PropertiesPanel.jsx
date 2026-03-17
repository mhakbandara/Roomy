import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";
import { cn } from "../../utils/cn";

function toFixedNumber(value, decimals) {
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  return num.toFixed(decimals);
}

export default function PropertiesPanel({
  selectedItem,
  onUpdate,
  onRequestDelete,
  className,
}) {
  const colorOptions = useMemo(
    () => selectedItem?.colorOptions ?? [],
    [selectedItem],
  );
  const materialOptions = useMemo(
    () => selectedItem?.materialOptions ?? [],
    [selectedItem],
  );

  return (
    <div className={cn("w-full lg:w-[320px] shrink-0", className)}>
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-600">PROPERTIES</div>
            <div className="text-sm font-semibold text-slate-900">
              {selectedItem ? selectedItem.itemName : "No selection"}
            </div>
          </div>
          {selectedItem ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onRequestDelete?.(selectedItem.itemId)}
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Remove
            </Button>
          ) : null}
        </div>

        <div className="p-5">
          {!selectedItem ? (
            <div className="text-sm text-slate-600">
              Select an item in the editor to edit its properties.
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="text-xs font-semibold text-slate-900">POSITION</div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Input
                    label="X (m)"
                    type="number"
                    value={toFixedNumber(selectedItem.x, 2)}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        x: Number(e.target.value),
                      })
                    }
                  />
                  <Input
                    label="Y (m)"
                    type="number"
                    value={toFixedNumber(selectedItem.y, 2)}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        y: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">
                  DIMENSIONS
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Input
                    label="Width (cm)"
                    type="number"
                    value={toFixedNumber(selectedItem.width * 100, 0)}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        width: Number(e.target.value) / 100,
                      })
                    }
                  />
                  <Input
                    label="Depth (cm)"
                    type="number"
                    value={toFixedNumber(selectedItem.depth * 100, 0)}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        depth: Number(e.target.value) / 100,
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">
                  ORIENTATION
                </div>
                <div className="mt-3">
                  <Input
                    label="Rotation (°)"
                    type="number"
                    value={toFixedNumber(selectedItem.rotation, 0)}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        rotation: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">
                  APPEARANCE
                </div>
                <div className="mt-3">
                  <div className="text-sm text-slate-700">Primary Color</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {colorOptions.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={cn(
                          "h-8 w-8 rounded-2xl border",
                          selectedItem.color === c
                            ? "border-blue-600 ring-2 ring-blue-500/15"
                            : "border-slate-200 hover:shadow-sm",
                        )}
                        style={{ backgroundColor: c }}
                        onClick={() =>
                          onUpdate?.(selectedItem.itemId, { color: c })
                        }
                      />
                    ))}
                    {colorOptions.length === 0 ? (
                      <div className="text-sm text-slate-600">No colors.</div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">
                  MATERIAL
                </div>
                <div className="mt-3">
                  <label className="block">
                    <div className="text-sm font-medium text-slate-800">
                      Material
                    </div>
                    <select
                      className="mt-2 w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-slate-900/10"
                      value={selectedItem.material ?? ""}
                      onChange={(e) =>
                        onUpdate?.(selectedItem.itemId, {
                          material: e.target.value,
                        })
                      }
                    >
                      {materialOptions.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      {materialOptions.length === 0 ? (
                        <option value="">Default</option>
                      ) : null}
                    </select>
                  </label>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900">
                  SHADING LEVEL
                </div>
                <div className="mt-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={selectedItem.shading ?? 0.5}
                    onChange={(e) =>
                      onUpdate?.(selectedItem.itemId, {
                        shading: Number(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>Hard</span>
                    <span>Soft</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
