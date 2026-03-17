function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function asNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function getRoomFootprint({ roomShape, roomWidthMeters, roomLengthMeters }) {
  const w = Math.max(1, asNumber(roomWidthMeters, 1));
  const l = Math.max(1, asNumber(roomLengthMeters, 1));
  const shape = roomShape ?? "rectangular";

  if (shape === "circular") {
    const diameter = w;
    const radius = diameter / 2;
    return { kind: "circle", radius, diameter };
  }

  if (shape === "l_shaped") {
    const cutW = clamp(w * 0.4, 0.8, w * 0.65);
    const cutL = clamp(l * 0.4, 0.8, l * 0.65);
    const hw = w / 2;
    const hl = l / 2;
    const x1 = hw - cutW;
    const z1 = hl - cutL;
    return {
      kind: "polygon",
      points: [
        { x: -hw, z: -hl },
        { x: hw, z: -hl },
        { x: hw, z: z1 },
        { x: x1, z: z1 },
        { x: x1, z: hl },
        { x: -hw, z: hl },
      ],
      width: w,
      length: l,
    };
  }

  if (shape === "t_shaped") {
    const topDepth = clamp(l * 0.35, 0.9, l * 0.55);
    const stemW = clamp(w * 0.35, 0.9, w * 0.6);
    const hw = w / 2;
    const hl = l / 2;
    const zTop = -hl + topDepth;
    const stemHalf = stemW / 2;
    return {
      kind: "polygon",
      points: [
        { x: -hw, z: -hl },
        { x: hw, z: -hl },
        { x: hw, z: zTop },
        { x: stemHalf, z: zTop },
        { x: stemHalf, z: hl },
        { x: -stemHalf, z: hl },
        { x: -stemHalf, z: zTop },
        { x: -hw, z: zTop },
      ],
      width: w,
      length: l,
    };
  }

  return {
    kind: "polygon",
    points: [
      { x: -w / 2, z: -l / 2 },
      { x: w / 2, z: -l / 2 },
      { x: w / 2, z: l / 2 },
      { x: -w / 2, z: l / 2 },
    ],
    width: w,
    length: l,
  };
}

export function getWallSegmentsFromFootprint(footprint) {
  if (!footprint) return [];
  if (footprint.kind === "circle") {
    const segments = 48;
    const pts = [];
    for (let i = 0; i < segments; i += 1) {
      const t = (i / segments) * Math.PI * 2;
      pts.push({
        x: Math.cos(t) * footprint.radius,
        z: Math.sin(t) * footprint.radius,
      });
    }
    return pts.map((a, idx) => {
      const b = pts[(idx + 1) % pts.length];
      return { a, b };
    });
  }

  const pts = footprint.points ?? [];
  if (pts.length < 3) return [];
  return pts.map((a, idx) => {
    const b = pts[(idx + 1) % pts.length];
    return { a, b };
  });
}

