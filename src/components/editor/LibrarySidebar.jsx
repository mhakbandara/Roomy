import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  getFurnitureCategoriesForRoomType,
  listFurniture,
  roomTypes,
} from "../../data/furnitureCatalog";
import { cn } from "../../utils/cn";
import Input from "../common/Input";
import FurnitureCard from "../furniture/FurnitureCard";

export default function LibrarySidebar({
  roomType,
  onAddItem,
  addedItems = [],
  selectedItemId,
  onSelectAddedItem,
}) {
  const [roomTypeFilter, setRoomTypeFilter] = useState(roomType);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => getFurnitureCategoriesForRoomType(roomTypeFilter),
    [roomTypeFilter],
  );

  const items = useMemo(() => {
    const list = listFurniture({
      roomType: roomTypeFilter,
      category: category || undefined,
    });
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((i) => i.name.toLowerCase().includes(q));
  }, [roomTypeFilter, category, query]);

  return (
    <div className="w-full lg:w-[290px] shrink-0">
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <div className="text-sm font-semibold text-slate-900">Library</div>
          <div className="text-xs text-slate-600">Furniture Assets</div>
        </div>

        <div className="p-4">
          <div className="text-xs font-semibold text-slate-900">
            Room filter
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {roomTypes.map((rt) => (
              <button
                key={rt.key}
                type="button"
                className={cn(
                  "h-9 px-3 rounded-2xl border text-xs font-medium transition-colors",
                  rt.key === roomTypeFilter
                    ? "border-blue-200 bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                )}
                onClick={() => {
                  setRoomTypeFilter(rt.key);
                  setCategory("");
                }}
              >
                {rt.label}
              </button>
            ))}
          </div>

          <Input
            className="mt-4"
            placeholder="Search furniture"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leading={<Search className="h-4 w-4" />}
          />
          <div className="mt-4 space-y-1">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={cn(
                  "w-full text-left px-3 py-2 rounded-2xl text-sm transition-colors",
                  c === category
                    ? "bg-blue-50 text-blue-800 border border-blue-200"
                    : "text-slate-700 hover:bg-slate-50",
                )}
                onClick={() => setCategory((prev) => (prev === c ? "" : c))}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-2">
            {items.map((i) => (
              <FurnitureCard key={i.id} item={i} onAdd={onAddItem} />
            ))}
            {items.length === 0 ? (
              <div className="text-sm text-slate-600 py-6 text-center">
                No items found.
              </div>
            ) : null}
          </div>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-900">
            Added Items
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {addedItems.slice(0, 6).map((it) => (
              <button
                key={it.itemId}
                type="button"
                onClick={() => onSelectAddedItem?.(it.itemId)}
                className={cn(
                  "h-16 rounded-2xl border bg-white overflow-hidden flex items-center justify-center",
                  selectedItemId === it.itemId
                    ? "border-blue-600 ring-2 ring-blue-500/15"
                    : "border-slate-200 hover:bg-slate-50",
                )}
              >
                {it.image ? (
                  <img
                    src={it.image}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="text-xs text-slate-600 px-2 text-center">
                    {it.itemName}
                  </div>
                )}
              </button>
            ))}
          </div>
          {addedItems.length === 0 ? (
            <div className="mt-3 text-sm text-slate-600">No items yet.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
