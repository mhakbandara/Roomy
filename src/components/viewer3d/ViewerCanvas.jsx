import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import RoomScene from "./RoomScene";

export default function ViewerCanvas({
  roomSetup,
  items,
  selectedItemId,
  onSelectItemId,
  onUpdateItem,
  onControlsReady,
}) {
  const controlsRef = useRef(null);

  const cameraPosition = useMemo(() => {
    const w = Math.max(1, Number(roomSetup.roomWidth) || 1);
    const l = Math.max(1, Number(roomSetup.roomLength) || 1);
    const maxDim = Math.max(w, l);
    const dist = Math.max(4.2, maxDim * 1.35);
    return [dist, Math.max(4.5, maxDim * 1.1), dist];
  }, [roomSetup.roomWidth, roomSetup.roomLength]);

  return (
    <Canvas
      shadows
      camera={{ position: cameraPosition, fov: 50, near: 0.1, far: 100 }}
      onPointerMissed={() => onSelectItemId?.(null)}
    >
      <color attach="background" args={["#F8FAFC"]} />
      <RoomScene
        roomShape={roomSetup.roomShape}
        roomWidthMeters={roomSetup.roomWidth}
        roomLengthMeters={roomSetup.roomLength}
        wallColor={roomSetup.wallColor}
        floorColor={roomSetup.floorColor}
        items={items}
        selectedItemId={selectedItemId}
        onSelectItemId={onSelectItemId}
        onUpdateItem={onUpdateItem}
        controlsRef={controlsRef}
      />
      <ControlsBridge
        controlsRef={controlsRef}
        onControlsReady={onControlsReady}
      />
    </Canvas>
  );
}

function ControlsBridge({ controlsRef, onControlsReady }) {
  const called = useRef(false);
  useEffect(() => {
    if (called.current) return;
    if (!controlsRef.current) return;
    called.current = true;
    onControlsReady?.(controlsRef.current);
  }, [controlsRef, onControlsReady]);
  return null;
}
