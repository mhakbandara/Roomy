import { useEffect, useMemo, useRef, useState } from "react";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getRoomFootprint, getWallSegmentsFromFootprint } from "../../utils/roomFootprint";

function hexToLinearColor(hex) {
  if (!hex || typeof hex !== "string") return "#E5E7EB";
  return hex;
}

function normalizeKey(item) {
  return `${item.itemSourceId ?? ""} ${item.itemName ?? ""}`.toLowerCase();
}

function materialFromItem(item) {
  const baseColor = hexToLinearColor(item.color);
  const shading = typeof item.shading === "number" ? item.shading : 0.5;
  const m = `${item.material ?? ""}`.toLowerCase();

  const metalness = m.includes("metal")
    ? 0.65
    : m.includes("stone")
      ? 0.08
      : 0.05;
  const roughness = m.includes("leather")
    ? 0.45 + shading * 0.15
    : m.includes("wood")
      ? 0.75 + shading * 0.15
      : 0.6 + shading * 0.25;

  return { color: baseColor, metalness, roughness: Math.min(1, roughness) };
}

function materialProps(item, selected) {
  const base = materialFromItem(item);
  return {
    ...base,
    emissive: selected ? "#2563EB" : "#000000",
    emissiveIntensity: selected ? 0.08 : 0,
  };
}

function OutlineBox({ size }) {
  const [w, h, d] = size;
  return (
    <mesh>
      <boxGeometry args={[w + 0.02, h + 0.02, d + 0.02]} />
      <meshBasicMaterial color="#2563EB" wireframe transparent opacity={0.85} />
    </mesh>
  );
}

function CommonGroup({ item, height, onSelect, onHoverChange, children }) {
  const rotY = ((item.rotation ?? 0) * Math.PI) / 180;
  const x = item.x ?? 0;
  const z = item.y ?? 0;

  return (
    <group
      position={[x, height / 2, z]}
      rotation={[0, rotY, 0]}
      onPointerDown={(e) => {
        e.stopPropagation();
        onSelect?.({ ray: e.ray, altKey: Boolean(e.nativeEvent?.altKey) });
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverChange?.(false);
      }}
    >
      {children}
    </group>
  );
}

function SofaMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.2, item.width ?? 1.6);
  const d = Math.max(0.2, item.depth ?? 0.8);
  const h = Math.max(0.15, item.height ?? 0.75);
  const mat = materialProps(item, selected || hovered);

  const seatH = Math.max(0.18, h * 0.35);
  const backH = Math.max(0.25, h * 0.65);
  const armW = Math.min(w * 0.18, 0.25);
  const innerW = Math.max(0.1, w - armW * 2);

  return (
    <CommonGroup
      item={item}
      height={h}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <mesh position={[0, -h / 2 + seatH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, seatH, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh
        position={[0, -h / 2 + seatH + backH / 2, -d * 0.33]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[innerW, backH, d * 0.22]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh
        position={[-(w / 2 - armW / 2), -h / 2 + (seatH + backH * 0.55) / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[armW, seatH + backH * 0.55, d * 0.95]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh
        position={[w / 2 - armW / 2, -h / 2 + (seatH + backH * 0.55) / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[armW, seatH + backH * 0.55, d * 0.95]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {selected || hovered ? <OutlineBox size={[w, h, d]} /> : null}
    </CommonGroup>
  );
}

function ChairMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.2, item.width ?? 0.5);
  const d = Math.max(0.2, item.depth ?? 0.5);
  const h = Math.max(0.2, item.height ?? 0.9);
  const mat = materialProps(item, selected || hovered);

  const seatH = Math.max(0.12, h * 0.22);
  const backH = Math.max(0.2, h * 0.45);
  const legH = Math.max(0.18, h * 0.33);
  const legW = Math.max(0.03, Math.min(w, d) * 0.08);
  const xOff = w / 2 - legW / 2;
  const zOff = d / 2 - legW / 2;

  return (
    <CommonGroup
      item={item}
      height={h}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <mesh
        position={[0, -h / 2 + legH + seatH / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, seatH, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh
        position={[0, -h / 2 + legH + seatH + backH / 2, -d * 0.33]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w * 0.9, backH, d * 0.12]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {[
        [-xOff, -h / 2 + legH / 2, -zOff],
        [xOff, -h / 2 + legH / 2, -zOff],
        [-xOff, -h / 2 + legH / 2, zOff],
        [xOff, -h / 2 + legH / 2, zOff],
      ].map((p, idx) => (
        <mesh key={idx} position={p} castShadow receiveShadow>
          <boxGeometry args={[legW, legH, legW]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      ))}
      {selected || hovered ? <OutlineBox size={[w, h, d]} /> : null}
    </CommonGroup>
  );
}

function TableMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.3, item.width ?? 1.2);
  const d = Math.max(0.3, item.depth ?? 0.7);
  const h = Math.max(0.25, item.height ?? 0.75);
  const mat = materialProps(item, selected || hovered);

  const topT = Math.max(0.05, h * 0.12);
  const legH = h - topT;
  const legW = Math.max(0.035, Math.min(w, d) * 0.06);
  const xOff = w / 2 - legW / 2;
  const zOff = d / 2 - legW / 2;

  return (
    <CommonGroup
      item={item}
      height={h}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <mesh
        position={[0, -h / 2 + legH + topT / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, topT, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {[
        [-xOff, -h / 2 + legH / 2, -zOff],
        [xOff, -h / 2 + legH / 2, -zOff],
        [-xOff, -h / 2 + legH / 2, zOff],
        [xOff, -h / 2 + legH / 2, zOff],
      ].map((p, idx) => (
        <mesh key={idx} position={p} castShadow receiveShadow>
          <boxGeometry args={[legW, legH, legW]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      ))}
      {selected || hovered ? <OutlineBox size={[w, h, d]} /> : null}
    </CommonGroup>
  );
}

function BedMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.6, item.width ?? 1.6);
  const d = Math.max(1, item.depth ?? 2.0);
  const h = Math.max(0.25, item.height ?? 0.6);
  const mat = materialProps(item, selected || hovered);

  const baseH = Math.max(0.18, h * 0.45);
  const mattressH = Math.max(0.14, h * 0.35);
  const headH = Math.max(0.35, h * 0.9);
  const totalH = Math.max(h, headH);

  return (
    <CommonGroup
      item={item}
      height={totalH}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <mesh position={[0, -h / 2 + baseH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, baseH, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh
        position={[0, -h / 2 + baseH + mattressH / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w * 0.98, mattressH, d * 0.96]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.95} metalness={0} />
      </mesh>
      <mesh
        position={[0, -h / 2 + headH / 2, -d / 2 + 0.08]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, headH, 0.12]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {selected || hovered ? <OutlineBox size={[w, totalH, d]} /> : null}
    </CommonGroup>
  );
}

function CabinetMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.3, item.width ?? 0.8);
  const d = Math.max(0.3, item.depth ?? 0.5);
  const h = Math.max(0.3, item.height ?? 0.9);
  const mat = materialProps(item, selected || hovered);

  return (
    <CommonGroup
      item={item}
      height={h}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {selected || hovered ? <OutlineBox size={[w, h, d]} /> : null}
    </CommonGroup>
  );
}

function DefaultBoxMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const w = Math.max(0.05, item.width ?? 0.5);
  const d = Math.max(0.05, item.depth ?? 0.5);
  const h = Math.max(0.05, item.height ?? 0.4);
  const mat = materialProps(item, selected || hovered);
  const rotY = ((item.rotation ?? 0) * Math.PI) / 180;

  return (
    <mesh
      position={[item.x ?? 0, h / 2, item.y ?? 0]}
      rotation={[0, rotY, 0]}
      castShadow
      receiveShadow
      onPointerDown={(e) => {
        e.stopPropagation();
        onSelect?.({ ray: e.ray, altKey: Boolean(e.nativeEvent?.altKey) });
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverChange?.(false);
      }}
    >
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial {...mat} />
      {selected || hovered ? <OutlineBox size={[w, h, d]} /> : null}
    </mesh>
  );
}

function ItemMesh({ item, selected, hovered, onSelect, onHoverChange }) {
  const key = normalizeKey(item);
  if (key.includes("sofa")) {
    return (
      <SofaMesh
        item={item}
        selected={selected}
        hovered={hovered}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }
  if (key.includes("chair")) {
    return (
      <ChairMesh
        item={item}
        selected={selected}
        hovered={hovered}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }
  if (key.includes("table") || key.includes("desk")) {
    return (
      <TableMesh
        item={item}
        selected={selected}
        hovered={hovered}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }
  if (key.includes("bed")) {
    return (
      <BedMesh
        item={item}
        selected={selected}
        hovered={hovered}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }
  if (
    key.includes("cabinet") ||
    key.includes("nightstand") ||
    key.includes("island")
  ) {
    return (
      <CabinetMesh
        item={item}
        selected={selected}
        hovered={hovered}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }
  return (
    <DefaultBoxMesh
      item={item}
      selected={selected}
      hovered={hovered}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    />
  );
}

export default function RoomScene({
  roomShape = "rectangular",
  roomWidthMeters,
  roomLengthMeters,
  wallColor,
  floorColor,
  items,
  selectedItemId,
  onSelectItemId,
  onUpdateItem,
  controlsRef,
}) {
  const [hoveredItemId, setHoveredItemId] = useState(null);
  const roomW = Math.max(1, Number(roomWidthMeters) || 1);
  const roomL = Math.max(1, Number(roomLengthMeters) || 1);
  const wallH = 2.6;
  const wallT = 0.08;

  const roomGeo = useMemo(() => {
    const wallMatColor = hexToLinearColor(wallColor);
    const floorMatColor = hexToLinearColor(floorColor);
    const footprint = getRoomFootprint({
      roomShape,
      roomWidthMeters: roomW,
      roomLengthMeters: roomL,
    });
    const wallSegments = getWallSegmentsFromFootprint(footprint);

    const floorShape =
      footprint.kind === "polygon"
        ? (() => {
            const pts = footprint.points ?? [];
            const s = new THREE.Shape();
            if (pts.length > 0) {
              s.moveTo(pts[0].x, pts[0].z);
              for (let i = 1; i < pts.length; i += 1) s.lineTo(pts[i].x, pts[i].z);
              s.closePath();
            }
            return s;
          })()
        : null;

    return { wallMatColor, floorMatColor, footprint, wallSegments, floorShape };
  }, [roomShape, roomW, roomL, wallColor, floorColor]);

  const orbit = useRef(null);
  const draggingItemIdRef = useRef(null);
  const dragModeRef = useRef("move");
  const rotateStartPointerXRef = useRef(0);
  const rotateStartRotationRef = useRef(0);
  const dragOffsetRef = useRef(new THREE.Vector3());
  const dragPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const lastDragPosRef = useRef({ x: null, z: null });
  const { camera, raycaster, pointer } = useThree();

  const itemsById = useMemo(() => {
    const map = new Map();
    for (const it of items ?? []) map.set(it.itemId, it);
    return map;
  }, [items]);

  function clampToRoom(item, x, z) {
    const w = Math.max(0.05, Number(item?.width) || 0.5);
    const d = Math.max(0.05, Number(item?.depth) || 0.5);
    const halfW = roomW / 2 - w / 2;
    const halfL = roomL / 2 - d / 2;
    return {
      x: Math.max(-halfW, Math.min(halfW, x)),
      z: Math.max(-halfL, Math.min(halfL, z)),
    };
  }

  function startDrag(itemId, payload) {
    const it = itemsById.get(itemId);
    if (!it) return;
    const mode = payload?.altKey ? "rotate" : "move";
    dragModeRef.current = mode;

    if (mode === "rotate") {
      rotateStartPointerXRef.current = pointer.x;
      rotateStartRotationRef.current = Number(it.rotation) || 0;
      draggingItemIdRef.current = itemId;
      if (controlsRef?.current) controlsRef.current.enabled = false;
      return;
    }

    const ray = payload?.ray;
    if (!ray) return;

    const hit = new THREE.Vector3();
    const ok = ray.intersectPlane(dragPlaneRef.current, hit);
    if (!ok) return;

    const current = new THREE.Vector3(it.x ?? 0, 0, it.y ?? 0);
    dragOffsetRef.current.copy(current).sub(hit);
    draggingItemIdRef.current = itemId;
    lastDragPosRef.current = { x: it.x ?? 0, z: it.y ?? 0 };
    if (controlsRef?.current) controlsRef.current.enabled = false;
  }

  useEffect(() => {
    function stopDrag() {
      if (!draggingItemIdRef.current) return;
      draggingItemIdRef.current = null;
      lastDragPosRef.current = { x: null, z: null };
      if (controlsRef?.current) controlsRef.current.enabled = true;
    }

    function onPointerUp() {
      stopDrag();
    }
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      stopDrag();
    };
  }, [controlsRef]);

  useFrame(() => {
    const draggingId = draggingItemIdRef.current;
    if (!draggingId) return;
    const it = itemsById.get(draggingId);
    if (!it) return;

    if (dragModeRef.current === "rotate") {
      const delta = pointer.x - rotateStartPointerXRef.current;
      const raw = rotateStartRotationRef.current + delta * 180;
      if (Math.abs((Number(it.rotation) || 0) - raw) > 0.05) {
        onUpdateItem?.(draggingId, { rotation: raw });
      }
      return;
    }

    raycaster.setFromCamera(pointer, camera);
    const hit = new THREE.Vector3();
    const ok = raycaster.ray.intersectPlane(dragPlaneRef.current, hit);
    if (!ok) return;

    const next = hit.clone().add(dragOffsetRef.current);
    const clamped = clampToRoom(it, next.x, next.z);
    const prev = lastDragPosRef.current;
    if (
      prev.x === null ||
      Math.abs(prev.x - clamped.x) > 0.001 ||
      Math.abs(prev.z - clamped.z) > 0.001
    ) {
      lastDragPosRef.current = { x: clamped.x, z: clamped.z };
      onUpdateItem?.(draggingId, { x: clamped.x, y: clamped.z });
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[4.5, 7.5, 3.5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-5, 4, -3]} intensity={0.35} />
      <Environment preset="city" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        {roomGeo.footprint.kind === "circle" ? (
          <circleGeometry args={[roomGeo.footprint.radius, 64]} />
        ) : (
          <shapeGeometry args={[roomGeo.floorShape]} />
        )}
        <meshStandardMaterial
          color={roomGeo.floorMatColor}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {roomGeo.wallSegments.map((seg, idx) => {
        const dx = (seg.b?.x ?? 0) - (seg.a?.x ?? 0);
        const dz = (seg.b?.z ?? 0) - (seg.a?.z ?? 0);
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const midX = (seg.a.x + seg.b.x) / 2;
        const midZ = (seg.a.z + seg.b.z) / 2;
        const rotY = Math.atan2(dz, dx);
        return (
          <mesh
            key={idx}
            position={[midX, wallH / 2, midZ]}
            rotation={[0, rotY, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[len, wallH, wallT]} />
            <meshStandardMaterial
              color={roomGeo.wallMatColor}
              roughness={0.9}
              metalness={0}
            />
          </mesh>
        );
      })}

      {(items ?? []).map((it) => (
        <ItemMesh
          key={it.itemId}
          item={it}
          selected={it.itemId === selectedItemId}
          hovered={it.itemId === hoveredItemId}
          onSelect={(payload) => {
            onSelectItemId?.(it.itemId);
            startDrag(it.itemId, payload);
          }}
          onHoverChange={(hovered) =>
            setHoveredItemId((prev) => {
              if (hovered) return it.itemId;
              if (prev === it.itemId) return null;
              return prev;
            })
          }
        />
      ))}

      <ContactShadows
        opacity={0.35}
        scale={Math.max(roomW, roomL) * 1.25}
        blur={2.8}
        far={Math.max(roomW, roomL)}
        resolution={1024}
        position={[0, 0.001, 0]}
      />

      <OrbitControls
        ref={(r) => {
          orbit.current = r;
          if (controlsRef) controlsRef.current = r;
        }}
        enablePan
        enableRotate
        enableZoom
        maxPolarAngle={Math.PI / 2.15}
        minDistance={1.2}
        maxDistance={Math.max(12, Math.max(roomW, roomL) * 3)}
        target={[0, 0.8, 0]}
      />
    </>
  );
}
