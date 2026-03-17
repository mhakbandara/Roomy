import { useEffect, useMemo, useRef, useState } from "react";
import {
  Image as KonvaImage,
  Circle as KonvaCircle,
  Layer,
  Rect,
  Stage,
  Transformer,
  Group,
  Line,
} from "react-konva";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { getRoomFootprint } from "../../utils/roomFootprint";

function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return size;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function createGridLines({ x, y, width, height, step }) {
  const lines = [];
  for (let px = x; px <= x + width; px += step) {
    lines.push({ points: [px, y, px, y + height], key: `v-${px}` });
  }
  for (let py = y; py <= y + height; py += step) {
    lines.push({ points: [x, py, x + width, py], key: `h-${py}` });
  }
  return lines;
}

function FurnitureNode({
  item,
  pxPerMeter,
  roomCenter,
  selected,
  onSelect,
  onChange,
  nodeRef,
}) {
  const [img, setImg] = useState(null);

  const widthPx = item.width * pxPerMeter;
  const depthPx = item.depth * pxPerMeter;

  useEffect(() => {
    if (!item.image) return;
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.src = item.image;
    image.onload = () => setImg(image);
    image.onerror = () => setImg(null);
  }, [item.image]);

  const xPx = roomCenter.x + item.x * pxPerMeter;
  const yPx = roomCenter.y + item.y * pxPerMeter;

  return (
    <Group
      ref={nodeRef}
      x={xPx}
      y={yPx}
      rotation={item.rotation ?? 0}
      draggable
      onMouseDown={(e) => {
        e.cancelBubble = true;
        onSelect?.();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onSelect?.();
      }}
      onDragEnd={(e) => {
        const nx = (e.target.x() - roomCenter.x) / pxPerMeter;
        const ny = (e.target.y() - roomCenter.y) / pxPerMeter;
        onChange?.({
          x: nx,
          y: ny,
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);

        const newWidthPx = Math.max(10, widthPx * scaleX);
        const newDepthPx = Math.max(10, depthPx * scaleY);

        onChange?.({
          width: newWidthPx / pxPerMeter,
          depth: newDepthPx / pxPerMeter,
          rotation: node.rotation(),
        });
      }}
    >
      <Rect
        x={-widthPx / 2}
        y={-depthPx / 2}
        width={widthPx}
        height={depthPx}
        fill={img ? "transparent" : (item.color ?? "#CBD5E1")}
        cornerRadius={10}
        stroke={selected ? "#2563EB" : "transparent"}
        strokeWidth={selected ? 2 : 0}
      />
      {img ? (
        <KonvaImage
          x={-widthPx / 2}
          y={-depthPx / 2}
          width={widthPx}
          height={depthPx}
          image={img}
        />
      ) : null}
    </Group>
  );
}

export default function EditorCanvas({
  roomShape = "rectangular",
  roomWidthMeters,
  roomLengthMeters,
  wallColor,
  floorColor,
  items,
  selectedItemId,
  onSelectItemId,
  onUpdateItem,
  snapGridSizeMeters = 0.25,
  gridVisible = true,
  stageScale = 1,
  onStageScaleChange,
}) {
  const containerRef = useRef(null);
  const transformerRef = useRef(null);
  const itemNodes = useRef({});
  const size = useElementSize(containerRef);

  const padding = 40;
  const canvasWidth = size.width || 900;
  const canvasHeight = size.height || 560;

  const pxPerMeterBase = useMemo(() => {
    const w = Math.max(1, Number(roomWidthMeters) || 1);
    const l = Math.max(1, Number(roomLengthMeters) || 1);
    const availableW = Math.max(200, canvasWidth - padding * 2);
    const availableH = Math.max(200, canvasHeight - padding * 2);
    return Math.min(availableW / w, availableH / l);
  }, [canvasWidth, canvasHeight, roomWidthMeters, roomLengthMeters]);

  const pxPerMeter = pxPerMeterBase * stageScale;

  const roomRect = useMemo(() => {
    const widthPx = roomWidthMeters * pxPerMeter;
    const heightPx = roomLengthMeters * pxPerMeter;
    const x = (canvasWidth - widthPx) / 2;
    const y = (canvasHeight - heightPx) / 2;
    return { x, y, widthPx, heightPx };
  }, [
    canvasWidth,
    canvasHeight,
    pxPerMeter,
    roomWidthMeters,
    roomLengthMeters,
  ]);

  const footprint = useMemo(
    () =>
      getRoomFootprint({
        roomShape,
        roomWidthMeters,
        roomLengthMeters,
      }),
    [roomShape, roomWidthMeters, roomLengthMeters],
  );

  const roomCenter = useMemo(
    () => ({
      x: roomRect.x + roomRect.widthPx / 2,
      y: roomRect.y + roomRect.heightPx / 2,
    }),
    [roomRect],
  );

  const footprintPointsPx = useMemo(() => {
    if (!footprint || footprint.kind !== "polygon") return [];
    const points = [];
    for (const p of footprint.points ?? []) {
      points.push(roomCenter.x + p.x * pxPerMeter);
      points.push(roomCenter.y + p.z * pxPerMeter);
    }
    return points;
  }, [footprint, roomCenter, pxPerMeter]);

  const gridStep = useMemo(
    () => Math.max(18, pxPerMeter * Math.max(0.05, snapGridSizeMeters)),
    [pxPerMeter, snapGridSizeMeters],
  );
  const gridLines = useMemo(
    () =>
      createGridLines({
        x: roomRect.x,
        y: roomRect.y,
        width: roomRect.widthPx,
        height: roomRect.heightPx,
        step: gridStep,
      }),
    [roomRect, gridStep],
  );

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const selectedNode = selectedItemId
      ? itemNodes.current[selectedItemId]
      : null;
    if (selectedNode) {
      tr.nodes([selectedNode]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
    }
  }, [selectedItemId, items]);

  function handleStagePointerDown(e) {
    const stage = e.target.getStage();
    const clickedOnEmpty = e.target === stage;
    if (clickedOnEmpty) onSelectItemId?.(null);
  }

  function clampItemToRoom(itemPatch, baseItem) {
    const w = baseItem.width ?? 0.5;
    const d = baseItem.depth ?? 0.5;
    const halfW = roomWidthMeters / 2 - w / 2;
    const halfL = roomLengthMeters / 2 - d / 2;
    if (typeof itemPatch.x === "number")
      itemPatch.x = clamp(itemPatch.x, -halfW, halfW);
    if (typeof itemPatch.y === "number")
      itemPatch.y = clamp(itemPatch.y, -halfL, halfL);
    return itemPatch;
  }

  function onItemChange(itemId, patch) {
    const base = items.find((i) => i.itemId === itemId);
    if (!base) return;
    onUpdateItem?.(itemId, clampItemToRoom({ ...patch }, base));
  }

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <Stage
        width={canvasWidth}
        height={canvasHeight}
        onMouseDown={handleStagePointerDown}
        onTouchStart={handleStagePointerDown}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={canvasWidth}
            height={canvasHeight}
            fill="#F8FAFC"
          />
          {footprint?.kind === "circle" ? (
            <>
              <KonvaCircle
                x={roomCenter.x}
                y={roomCenter.y}
                radius={(footprint.radius ?? 1) * pxPerMeter}
                fill={floorColor ?? "#E5E7EB"}
                shadowColor="rgba(15,23,42,0.12)"
                shadowBlur={18}
                shadowOffsetX={0}
                shadowOffsetY={10}
              />
              <KonvaCircle
                x={roomCenter.x}
                y={roomCenter.y}
                radius={(footprint.radius ?? 1) * pxPerMeter}
                stroke={wallColor ?? "#CBD5E1"}
                strokeWidth={6}
              />
            </>
          ) : (
            <>
              <Line
                points={footprintPointsPx}
                closed
                fill={floorColor ?? "#E5E7EB"}
                shadowColor="rgba(15,23,42,0.12)"
                shadowBlur={18}
                shadowOffsetX={0}
                shadowOffsetY={10}
              />
              <Line
                points={footprintPointsPx}
                closed
                stroke={wallColor ?? "#CBD5E1"}
                strokeWidth={6}
              />
            </>
          )}
          {gridVisible
            ? gridLines.map((l) => (
                <Line
                  key={l.key}
                  points={l.points}
                  stroke="rgba(15,23,42,0.06)"
                  strokeWidth={1}
                />
              ))
            : null}
          {items.map((item) => {
            return (
              <FurnitureNode
                key={item.itemId}
                item={item}
                pxPerMeter={pxPerMeter}
                roomCenter={roomCenter}
                selected={item.itemId === selectedItemId}
                onSelect={() => onSelectItemId?.(item.itemId)}
                onChange={(patch) => onItemChange(item.itemId, patch)}
                nodeRef={(el) => {
                  if (el) itemNodes.current[item.itemId] = el;
                }}
              />
            );
          })}
          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={[
              "top-left",
              "top-right",
              "bottom-left",
              "bottom-right",
              "middle-left",
              "middle-right",
              "top-center",
              "bottom-center",
            ]}
            anchorSize={8}
            borderStroke="#2563EB"
            anchorStroke="#2563EB"
            anchorFill="#FFFFFF"
            borderDash={[4, 4]}
          />
        </Layer>
      </Stage>

      <div className="absolute right-4 bottom-4 flex flex-col gap-2">
        <button
          type="button"
          className="h-10 w-10 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 flex items-center justify-center text-slate-900"
          onClick={() => onStageScaleChange?.(Math.min(2, stageScale + 0.1))}
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="h-10 w-10 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 flex items-center justify-center text-slate-900"
          onClick={() => onStageScaleChange?.(Math.max(0.6, stageScale - 0.1))}
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="h-10 w-10 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 flex items-center justify-center text-slate-900"
          onClick={() => onStageScaleChange?.(1)}
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
