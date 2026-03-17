export function serializeDesign({ roomSetup, items }) {
  const rs = roomSetup ?? {};
  return {
    roomName: rs.roomName ?? "",
    roomType: rs.roomType ?? "living_room",
    roomShape: rs.roomShape ?? "rectangular",
    roomWidth: Number(rs.roomWidth) || 1,
    roomLength: Number(rs.roomLength) || 1,
    wallColor: rs.wallColor ?? "#F3F4F6",
    floorColor: rs.floorColor ?? "#E5E7EB",
    items: (items ?? []).map((it) => ({
      itemId: it.itemId,
      itemName: it.itemName,
      x: Number(it.x) || 0,
      y: Number(it.y) || 0,
      z: Number(it.z) || 0,
      width: Number(it.width) || 0.5,
      depth: Number(it.depth) || 0.5,
      height: Number(it.height) || 0.4,
      rotation: Number(it.rotation) || 0,
      scale: Number(it.scale) || 1,
      color: it.color ?? "#CBD5E1",
      material: it.material ?? "",
      shading: typeof it.shading === "number" ? it.shading : 0.5,
      image: it.image ?? "",
      itemSourceId: it.itemSourceId ?? "",
      colorOptions: it.colorOptions ?? [],
      materialOptions: it.materialOptions ?? [],
    })),
  };
}

export function deserializeDesign(doc) {
  if (!doc) return null;
  const roomSetup = {
    roomName: doc.roomName ?? "",
    roomType: doc.roomType ?? "living_room",
    roomShape: doc.roomShape ?? "rectangular",
    roomWidth: Number(doc.roomWidth) || 1,
    roomLength: Number(doc.roomLength) || 1,
    wallColor: doc.wallColor ?? "#F3F4F6",
    floorColor: doc.floorColor ?? "#E5E7EB",
  };

  const items = (doc.items ?? []).map((it) => ({
    itemId: it.itemId,
    itemName: it.itemName,
    x: Number(it.x) || 0,
    y: Number(it.y) || 0,
    z: Number(it.z) || 0,
    width: Number(it.width) || 0.5,
    depth: Number(it.depth) || 0.5,
    height: Number(it.height) || 0.4,
    rotation: Number(it.rotation) || 0,
    scale: Number(it.scale) || 1,
    color: it.color ?? "#CBD5E1",
    material: it.material ?? "",
    shading: typeof it.shading === "number" ? it.shading : 0.5,
    image: it.image ?? "",
    itemSourceId: it.itemSourceId ?? "",
    colorOptions: it.colorOptions ?? [],
    materialOptions: it.materialOptions ?? [],
  }));

  return { roomSetup, items };
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
