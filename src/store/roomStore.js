import { create } from "zustand";

const initialRoomSetup = {
  roomName: "",
  roomType: "living_room",
  roomWidth: 5,
  roomLength: 5,
  roomShape: "rectangular",
  wallColor: "#F3F4F6",
  floorColor: "#E5E7EB",
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function snapValue(value, step) {
  if (!step) return value;
  return Math.round(value / step) * step;
}

function snapAngle(deg, stepDeg) {
  if (!stepDeg) return deg;
  return Math.round(deg / stepDeg) * stepDeg;
}

function normalizeAngle(deg) {
  const n = Number(deg);
  if (!Number.isFinite(n)) return deg;
  const m = ((n % 360) + 360) % 360;
  return m;
}

export const useRoomStore = create((set) => ({
  roomSetup: initialRoomSetup,
  designId: null,
  items: [],
  selectedItemId: null,
  viewMode: "2d",
  snapEnabled: false,
  snapGridSizeMeters: 0.25,
  gridVisible: true,

  setRoomSetup: (patch) =>
    set((state) => ({ roomSetup: { ...state.roomSetup, ...patch } })),
  resetRoomSetup: () => set({ roomSetup: initialRoomSetup }),

  setItems: (items) => set({ items }),
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  updateItem: (itemId, patch) =>
    set((state) => {
      const roomW = Math.max(1, Number(state.roomSetup.roomWidth) || 1);
      const roomL = Math.max(1, Number(state.roomSetup.roomLength) || 1);
      const snapStep = state.snapEnabled
        ? Number(state.snapGridSizeMeters) || 0
        : 0;
      const out = state.items.map((it) => {
        if (it.itemId !== itemId) return it;
        const next = { ...it, ...patch };

        if (Object.prototype.hasOwnProperty.call(patch ?? {}, "rotation")) {
          const coerced = Number(next.rotation);
          if (Number.isFinite(coerced)) next.rotation = coerced;
        }

        if (typeof next.rotation === "number") {
          if (state.snapEnabled) next.rotation = snapAngle(next.rotation, 15);
          next.rotation = normalizeAngle(next.rotation);
        }

        const w = Math.max(0.05, Number(next.width) || 0.5);
        const d = Math.max(0.05, Number(next.depth) || 0.5);
        const halfW = roomW / 2 - w / 2;
        const halfL = roomL / 2 - d / 2;

        if (typeof next.x === "number") {
          next.x = state.snapEnabled ? snapValue(next.x, snapStep) : next.x;
          next.x = clamp(next.x, -halfW, halfW);
        }
        if (typeof next.y === "number") {
          next.y = state.snapEnabled ? snapValue(next.y, snapStep) : next.y;
          next.y = clamp(next.y, -halfL, halfL);
        }

        return next;
      });
      return { items: out };
    }),
  removeItem: (itemId) =>
    set((state) => ({
      items: state.items.filter((it) => it.itemId !== itemId),
    })),

  setSelectedItemId: (itemId) => set({ selectedItemId: itemId }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSnapEnabled: (snapEnabled) => set({ snapEnabled }),
  toggleSnapEnabled: () => set((s) => ({ snapEnabled: !s.snapEnabled })),
  setSnapGridSizeMeters: (snapGridSizeMeters) => set({ snapGridSizeMeters }),
  toggleGridVisible: () => set((s) => ({ gridVisible: !s.gridVisible })),

  setDesignId: (designId) => set({ designId }),
  clearDesign: () =>
    set({
      designId: null,
      items: [],
      selectedItemId: null,
      roomSetup: initialRoomSetup,
    }),
  loadDesignIntoEditor: ({ designId, roomSetup, items }) =>
    set({
      designId: designId ?? null,
      roomSetup: { ...initialRoomSetup, ...(roomSetup ?? {}) },
      items: items ?? [],
      selectedItemId: null,
    }),
}));
