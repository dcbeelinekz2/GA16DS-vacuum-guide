import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Maximize2,
  MousePointerClick,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  DIAGRAM_HEIGHT,
  DIAGRAM_HOSE_MAP,
  DIAGRAM_HOSE_PATHS,
  DIAGRAM_HOTSPOTS,
  DIAGRAM_WIDTH,
  ECCS_SCHEMA_PINS,
  LOGIC_SCHEMA_PINS,
  SCHEMAS,
  type SchemaId,
} from '../data/diagramCoords';
import {
  HOSE_MAP,
  HOSE_SCHEMAS,
  SUBSYSTEMS,
  VACUUM_HOSES,
  type SubsystemId,
} from '../data/ga16dsData';

export interface InteractiveDiagramViewProps {
  mode: 'explore' | 'assembly';
  activeSchema: SchemaId;
  onChangeSchema: (schema: SchemaId) => void;
  selectedHoseId: string | null;
  selectedComponentId?: string | null;
  activeSubsystem: SubsystemId | 'all';
  onSelectHose: (hoseId: string | null) => void;
  onSelectComponent: (componentId: string) => void;
  onChangeSubsystem: (sub: SubsystemId | 'all') => void;
  assembledHoseIds?: string[];
  activeAssemblyHoseId?: string | null;
  assemblyHintShown?: boolean;
  onCompleteAssemblyHose?: (hoseId: string) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.2;
const SCHEMA_ORDER: SchemaId[] = ['u223a', 'logic', 'eccs'];

export const InteractiveDiagramView: React.FC<InteractiveDiagramViewProps> = ({
  mode,
  activeSchema,
  onChangeSchema,
  selectedHoseId,
  selectedComponentId = null,
  activeSubsystem,
  onSelectHose,
  onSelectComponent,
  onChangeSubsystem,
  assembledHoseIds = [],
  activeAssemblyHoseId = null,
  assemblyHintShown = false,
  onCompleteAssemblyHose,
}) => {
  const [hoveredHoseId, setHoveredHoseId] = useState<string | null>(null);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showPartBoxes, setShowPartBoxes] = useState(true);
  const [showHotspots, setShowHotspots] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [firstTap, setFirstTap] = useState<'start' | 'end' | null>(null);
  const [wrongFlash, setWrongFlash] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
    moved: boolean;
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, panX: 0, panY: 0, moved: false });
  const pinchRef = useRef<{ dist: number; startScale: number } | null>(null);
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  // Assembly trainer always runs on factory U223A 0003
  const effectiveSchema: SchemaId = mode === 'assembly' ? 'u223a' : activeSchema;
  const schemaMeta = SCHEMAS[effectiveSchema];
  const activePins =
    effectiveSchema === 'logic'
      ? LOGIC_SCHEMA_PINS
      : effectiveSchema === 'eccs'
        ? ECCS_SCHEMA_PINS
        : [];

  const assembledSet = useMemo(() => new Set(assembledHoseIds), [assembledHoseIds]);
  const extraCoreHoses = useMemo(
    () =>
      VACUUM_HOSES.filter((h) => {
        const list = HOSE_SCHEMAS[h.id] ?? [];
        return !list.includes(effectiveSchema);
      }),
    [effectiveSchema],
  );

  // Reset zoom/pan when switching between schemas
  useEffect(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
    setHoveredPinId(null);
  }, [effectiveSchema]);

  // Reset assembly endpoint tap when active hose changes
  useEffect(() => {
    setFirstTap(null);
    setWrongFlash(false);
  }, [activeAssemblyHoseId, mode]);

  const resetView = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const focusOnHose = useCallback(
    (hoseId: string | null) => {
      if (!hoseId || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      if (effectiveSchema === 'u223a') {
        const path = DIAGRAM_HOSE_MAP[hoseId];
        if (!path) return;
        const midX = (path.start[0] + path.end[0]) / 2;
        const midY = (path.start[1] + path.end[1]) / 2;
        const targetScale = 1.65;
        const dx = (DIAGRAM_WIDTH / 2 - midX) / DIAGRAM_WIDTH;
        const dy = (DIAGRAM_HEIGHT / 2 - midY) / DIAGRAM_HEIGHT;
        setScale(targetScale);
        setPan({
          x: dx * rect.width * 0.65 * targetScale,
          y: dy * rect.height * 0.65 * targetScale,
        });
        return;
      }

      const pin = activePins.find((p) => p.hoseId === hoseId);
      if (!pin) return;
      const midX = pin.x + pin.w / 2;
      const midY = pin.y + pin.h / 2;
      const targetScale = 1.65;
      const dx = (schemaMeta.width / 2 - midX) / schemaMeta.width;
      const dy = (schemaMeta.height / 2 - midY) / schemaMeta.height;
      setScale(targetScale);
      setPan({
        x: dx * rect.width * 0.6 * targetScale,
        y: dy * rect.height * 0.6 * targetScale,
      });
    },
    [effectiveSchema, activePins, schemaMeta.width, schemaMeta.height],
  );

  const handleZoom = useCallback((delta: number) => {
    setScale((prev) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(prev + delta).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    handleZoom(delta);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activeTouchesRef.current.size === 2) {
      const pts = Array.from(activeTouchesRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = { dist, startScale: scale };
      dragRef.current.active = false;
      return;
    }
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (activeTouchesRef.current.has(e.pointerId)) {
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activeTouchesRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activeTouchesRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchRef.current.dist > 10) {
        const next = Math.min(
          MAX_SCALE,
          Math.max(MIN_SCALE, (pinchRef.current.startScale * dist) / pinchRef.current.dist),
        );
        setScale(next);
        if (next <= 1.02) setPan({ x: 0, y: 0 });
      }
      return;
    }
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) dragRef.current.moved = true;
    if (scale > 1.02 && dragRef.current.moved) {
      if (!isDragging) setIsDragging(true);
      const maxX = 420 * (scale - 1);
      const maxY = 260 * (scale - 1);
      setPan({
        x: Math.max(-maxX, Math.min(maxX, dragRef.current.panX + dx)),
        y: Math.max(-maxY, Math.min(maxY, dragRef.current.panY + dy)),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    activeTouchesRef.current.delete(e.pointerId);
    if (activeTouchesRef.current.size < 2) pinchRef.current = null;
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      setIsDragging(false);
    }
  };

  const handleAssemblyEndpoint = (hoseId: string, which: 'start' | 'end') => {
    if (!activeAssemblyHoseId) return;
    if (hoseId !== activeAssemblyHoseId) {
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 550);
      return;
    }
    if (!firstTap) {
      setFirstTap(which);
      return;
    }
    if (firstTap !== which) {
      setFirstTap(null);
      onCompleteAssemblyHose?.(hoseId);
    }
  };

  const selectedPath = selectedHoseId ? DIAGRAM_HOSE_MAP[selectedHoseId] : null;
  const selectedHose = selectedHoseId ? HOSE_MAP[selectedHoseId] : null;
  const activeAssemblyPath = activeAssemblyHoseId ? DIAGRAM_HOSE_MAP[activeAssemblyHoseId] : null;
  const activeAssemblyHose = activeAssemblyHoseId ? HOSE_MAP[activeAssemblyHoseId] : null;

  const canFocusSelected =
    selectedHose &&
    (effectiveSchema === 'u223a'
      ? Boolean(selectedPath)
      : activePins.some((p) => p.hoseId === selectedHose.id));

  return (
    <div className="flex h-full flex-col bg-[#EEF1F5]">
      {/* Row 1: Schema switcher + compact zoom controls (big tap targets, zero wrapping clutter) */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E2E6EC] bg-white px-2.5 py-2 sm:px-4">
        {mode === 'explore' ? (
          <div className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto rounded-lg bg-[#F1F3F6] p-0.5">
            {SCHEMA_ORDER.map((sid) => {
              const active = effectiveSchema === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => onChangeSchema(sid)}
                  className={`min-h-[34px] shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                    active
                      ? 'bg-[#14181F] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#14181F]'
                  }`}
                >
                  {SCHEMAS[sid].shortLabel}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[#14181F]">
            <MousePointerClick className="h-4 w-4 shrink-0 text-[#2563EB]" />
            {activeAssemblyHose ? (
              <span className="truncate">
                <span className="font-mono text-[#2563EB]">{activeAssemblyHose.oemCode}</span>
                <span className="hidden sm:inline"> — {activeAssemblyHose.name}</span>
                {firstTap ? ' (2-я точка)' : ''}
              </span>
            ) : (
              <span className="truncate">Все трубки собраны!</span>
            )}
          </div>
        )}

        {/* Zoom controls */}
        <div className="flex shrink-0 items-center overflow-hidden rounded-lg border border-[#DCE1E8] bg-white">
          <button
            type="button"
            onClick={() => handleZoom(-0.35)}
            className="flex h-[34px] w-[32px] items-center justify-center text-[#374151] hover:bg-[#F1F3F6] active:bg-[#E2E6EC]"
            aria-label="Уменьшить"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="tabular-nums hidden px-1.5 font-mono text-[11px] font-semibold text-[#14181F] sm:inline">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoom(0.35)}
            className="flex h-[34px] w-[32px] items-center justify-center text-[#374151] hover:bg-[#F1F3F6] active:bg-[#E2E6EC]"
            aria-label="Увеличить"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="flex h-[34px] w-[32px] items-center justify-center border-l border-[#E2E6EC] text-[#374151] hover:bg-[#F1F3F6] active:bg-[#E2E6EC]"
            title="Сбросить масштаб"
            aria-label="Сбросить масштаб"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2: Single scrollable line for view toggles & subsystem filters */}
      {mode === 'explore' && (
        <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#E2E6EC] bg-[#FAFBFD] px-2.5 py-1.5 sm:px-4">
          {effectiveSchema === 'u223a' ? (
            <>
              <button
                type="button"
                onClick={() => setShowPartBoxes((v) => !v)}
                className={`min-h-[30px] shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  showPartBoxes
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-white text-[#4B5563]'
                }`}
              >
                Номера
              </button>
              <button
                type="button"
                onClick={() => setShowOverlay((v) => !v)}
                className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  showOverlay
                    ? 'border-[#DCE1E8] bg-white text-[#14181F]'
                    : 'border-[#E2E6EC] bg-[#F1F3F6] text-[#64748B]'
                }`}
              >
                {showOverlay ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                Шланги
              </button>
              <button
                type="button"
                onClick={() => setShowHotspots((v) => !v)}
                className={`min-h-[30px] shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  showHotspots
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-white text-[#4B5563]'
                }`}
              >
                Узлы
              </button>
              <span className="mx-0.5 h-4 w-px shrink-0 bg-[#DCE1E8]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  onChangeSubsystem('all');
                  resetView();
                }}
                className={`min-h-[30px] shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  activeSubsystem === 'all'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#EEF2F6] text-[#4B5563]'
                }`}
              >
                Все ({DIAGRAM_HOSE_PATHS.length})
              </button>
              {(Object.keys(SUBSYSTEMS) as SubsystemId[])
                .filter((sid) => sid !== 'ignition_brakes')
                .map((sid) => (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => {
                      onChangeSubsystem(sid);
                      onSelectHose(null);
                      if (sid === 'canister') {
                        setScale(1.45);
                        setPan({ x: -165, y: 0 });
                      } else if (sid === 'boost_eai') {
                        setScale(1.45);
                        setPan({ x: 220, y: 12 });
                      } else {
                        resetView();
                      }
                    }}
                    className={`inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      activeSubsystem === sid
                        ? 'bg-[#14181F] text-white'
                        : 'bg-[#EEF2F6] text-[#4B5563]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-sm"
                      style={{ backgroundColor: SUBSYSTEMS[sid].color }}
                    />
                    {SUBSYSTEMS[sid].shortName}
                  </button>
                ))}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowPins((v) => !v)}
                className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  showPins
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-white text-[#4B5563]'
                }`}
              >
                {showPins ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                Интерактивные зоны
              </button>
              <span className="truncate text-[11px] text-[#64748B]">
                {schemaMeta.description}
              </span>
            </>
          )}
        </div>
      )}

      {/* Main interactive canvas */}
      <div
        ref={stageRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-2 sm:p-4 ${
          scale > 1.02 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
        style={{ touchAction: 'none' }}
      >
        <div
          className="relative w-full max-w-[1060px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-md"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
            transformOrigin: 'center center',
            willChange: 'transform',
            transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <img
            src={`${import.meta.env.BASE_URL}${schemaMeta.image}`}
            alt={schemaMeta.title}
            draggable={false}
            className="block h-auto w-full select-none"
          />

          {/* Interactive Vector Overlay for U223A 0003 */}
          {effectiveSchema === 'u223a' && (
            <svg
              viewBox={`0 0 ${DIAGRAM_WIDTH} ${DIAGRAM_HEIGHT}`}
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="Интерактивный слой схемы U223A 0003"
            >
              {mode === 'explore' && (showOverlay || showPartBoxes) && selectedHoseId && selectedPath && (
                <rect
                  x="0"
                  y="0"
                  width={DIAGRAM_WIDTH}
                  height={DIAGRAM_HEIGHT}
                  fill="rgba(15, 23, 42, 0.24)"
                  className="pointer-events-auto"
                  onClick={() => {
                    if (!dragRef.current.moved) onSelectHose(null);
                  }}
                />
              )}

              {mode === 'explore' &&
                showHotspots &&
                DIAGRAM_HOTSPOTS.map((hs) => (
                  <g
                    key={hs.componentId}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!dragRef.current.moved) onSelectComponent(hs.componentId);
                    }}
                  >
                    <rect
                      x={hs.x}
                      y={hs.y}
                      width={hs.w}
                      height={hs.h}
                      rx="6"
                      fill="transparent"
                      stroke={hs.accent || '#2563EB'}
                      strokeOpacity={0.5}
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                    <title>{hs.label} — нажмите для описания</title>
                  </g>
                ))}

              {(showOverlay || showPartBoxes || mode === 'assembly') &&
                DIAGRAM_HOSE_PATHS.map((hp) => {
                  const hose = HOSE_MAP[hp.hoseId];
                  if (!hose) return null;

                  const isSelected = mode === 'explore' && selectedHoseId === hose.id;
                  const isHovered = mode === 'explore' && hoveredHoseId === hose.id;
                  const isAssembled = mode === 'assembly' && assembledSet.has(hose.id);
                  const matchesSub =
                    activeSubsystem === 'all' || hose.subsystem === activeSubsystem;

                  if (mode === 'assembly') {
                    if (!isAssembled && hose.id !== activeAssemblyHoseId) return null;
                    if (isAssembled) {
                      return (
                        <g key={hp.hoseId}>
                          <rect
                            x={hp.labelBox.x}
                            y={hp.labelBox.y}
                            width={hp.labelBox.w}
                            height={hp.labelBox.h}
                            rx="4"
                            fill={hose.color}
                            fillOpacity={0.2}
                            stroke={hose.color}
                            strokeWidth="1.5"
                          />
                          <path
                            d={hp.d}
                            fill="none"
                            stroke={hose.color}
                            strokeWidth={5}
                            strokeLinecap="round"
                            strokeOpacity={0.9}
                          />
                        </g>
                      );
                    }
                    if (assemblyHintShown && hose.id === activeAssemblyHoseId) {
                      return (
                        <g key={hp.hoseId}>
                          <rect
                            x={hp.labelBox.x}
                            y={hp.labelBox.y}
                            width={hp.labelBox.w}
                            height={hp.labelBox.h}
                            rx="4"
                            fill="#2563EB"
                            fillOpacity={0.24}
                            stroke="#2563EB"
                            strokeWidth="2"
                          />
                          <path
                            d={hp.d}
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth={5.5}
                            strokeDasharray="7 5"
                            strokeLinecap="round"
                            className="animate-vacuum-flow"
                          />
                        </g>
                      );
                    }
                    return null;
                  }

                  const dimmed =
                    !matchesSub ||
                    (selectedHoseId !== null && !isSelected && !isHovered);
                  const baseStroke = hose.innerDiameterMm >= 6 ? 4.5 : 3.2;
                  const strokeW = isSelected
                    ? baseStroke + 3.6
                    : isHovered
                      ? baseStroke + 2
                      : hose.userHighlighted
                        ? baseStroke + 1
                        : baseStroke;

                  return (
                    <g
                      key={hp.hoseId}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragRef.current.moved) return;
                        onSelectHose(hose.id);
                      }}
                      onMouseEnter={() => setHoveredHoseId(hose.id)}
                      onMouseLeave={() => setHoveredHoseId(null)}
                      style={{
                        opacity: dimmed ? 0.14 : 1,
                        transition: 'opacity 160ms ease',
                      }}
                    >
                      {showOverlay && (
                        <>
                          <path
                            d={hp.d}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={16}
                            strokeLinecap="round"
                          />
                          {(isSelected || isHovered || hose.userHighlighted) && (
                            <path
                              d={hp.d}
                              fill="none"
                              stroke={isSelected ? '#FFFFFF' : hose.color}
                              strokeOpacity={isSelected ? 0.94 : 0.28}
                              strokeWidth={strokeW + (isSelected ? 5 : 6)}
                              strokeLinecap="round"
                            />
                          )}
                          <path
                            d={hp.d}
                            fill="none"
                            stroke={hose.color}
                            strokeOpacity={isSelected || isHovered ? 1 : hose.userHighlighted ? 0.72 : 0.42}
                            strokeWidth={strokeW}
                            strokeDasharray={hose.id === 'H3' ? '6 5' : undefined}
                            strokeLinecap="round"
                          />
                          {isSelected && (
                            <path
                              d={hp.d}
                              fill="none"
                              stroke="#FFFFFF"
                              strokeWidth={2}
                              strokeDasharray="6 6"
                              strokeLinecap="round"
                              className="animate-vacuum-flow"
                            />
                          )}
                        </>
                      )}

                      {showPartBoxes && (
                        <g>
                          <rect
                            x={hp.labelBox.x - 2}
                            y={hp.labelBox.y - 2}
                            width={hp.labelBox.w + 4}
                            height={hp.labelBox.h + 4}
                            rx="5"
                            fill={hose.color}
                            fillOpacity={isSelected ? 0.34 : isHovered ? 0.26 : 0.11}
                            stroke={isSelected ? '#FFFFFF' : hose.color}
                            strokeOpacity={isSelected ? 0.95 : isHovered ? 0.9 : 0.55}
                            strokeWidth={isSelected ? 3.5 : isHovered ? 2.2 : 1.3}
                          />
                          {isSelected && (
                            <rect
                              x={hp.labelBox.x - 2}
                              y={hp.labelBox.y - 2}
                              width={hp.labelBox.w + 4}
                              height={hp.labelBox.h + 4}
                              rx="5"
                              fill="none"
                              stroke={hose.color}
                              strokeWidth="2.4"
                            />
                          )}
                          {(isSelected || isHovered) && (
                            <g transform={`translate(${hp.labelBox.x + 18}, ${Math.max(11, hp.labelBox.y - 10)})`}>
                              <rect x="-20" y="-8" width="40" height="14" rx="3" fill="#14181F" />
                              <text
                                y="2"
                                textAnchor="middle"
                                className="fill-white font-mono text-[8.5px] font-bold"
                              >
                                {hose.code}
                              </text>
                            </g>
                          )}
                        </g>
                      )}

                      {showOverlay && (isSelected || isHovered) && (
                        <>
                          <g transform={`translate(${hp.start[0]}, ${hp.start[1]})`}>
                            <circle r={isSelected ? 7.5 : 4.5} fill="#14181F" stroke="#FFFFFF" strokeWidth="1.8" />
                            {isSelected && (
                              <text y="3" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                                A
                              </text>
                            )}
                          </g>
                          <g transform={`translate(${hp.end[0]}, ${hp.end[1]})`}>
                            <circle r={isSelected ? 7.5 : 4.5} fill={hose.color} stroke="#FFFFFF" strokeWidth="1.8" />
                            {isSelected && (
                              <text y="3" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                                B
                              </text>
                            )}
                          </g>
                        </>
                      )}
                    </g>
                  );
                })}

              {mode === 'assembly' && activeAssemblyPath && (
                <>
                  {(['start', 'end'] as const).map((which) => {
                    const pt = activeAssemblyPath[which];
                    const picked = firstTap === which;
                    return (
                      <g
                        key={which}
                        className="cursor-pointer"
                        transform={`translate(${pt[0]}, ${pt[1]})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAssemblyEndpoint(activeAssemblyPath.hoseId, which);
                        }}
                      >
                        <circle r="20" fill="transparent" />
                        <circle
                          r="11.5"
                          fill={picked ? '#16A34A' : wrongFlash ? '#DC2626' : '#F59E0B'}
                          fillOpacity={0.28}
                          stroke={picked ? '#16A34A' : wrongFlash ? '#DC2626' : '#D97706'}
                          strokeWidth="2.5"
                        />
                        <circle
                          r="4.5"
                          fill={picked ? '#16A34A' : '#FFFFFF'}
                          stroke="#14181F"
                          strokeWidth="1.8"
                        />
                      </g>
                    );
                  })}
                </>
              )}
            </svg>
          )}

          {/* Interactive Vector Overlay for GIW logic & ECCS+EGR diagrams */}
          {effectiveSchema !== 'u223a' && showPins && (
            <svg
              viewBox={`0 0 ${schemaMeta.width} ${schemaMeta.height}`}
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label={`Интерактивные зоны: ${schemaMeta.title}`}
            >
              {activePins.map((pin) => {
                const isSelected =
                  (pin.hoseId && selectedHoseId === pin.hoseId) ||
                  (pin.componentId && selectedComponentId === pin.componentId);
                const isHovered = hoveredPinId === pin.id;
                return (
                  <g
                    key={pin.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPinId(pin.id)}
                    onMouseLeave={() => setHoveredPinId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (dragRef.current.moved) return;
                      if (pin.hoseId) onSelectHose(pin.hoseId);
                      else if (pin.componentId) onSelectComponent(pin.componentId);
                    }}
                  >
                    <rect
                      x={pin.x}
                      y={pin.y}
                      width={pin.w}
                      height={pin.h}
                      rx="6"
                      fill={pin.color}
                      fillOpacity={isSelected ? 0.3 : isHovered ? 0.22 : 0.08}
                      stroke={isSelected ? '#FFFFFF' : pin.color}
                      strokeOpacity={isSelected ? 0.98 : isHovered ? 0.92 : 0.65}
                      strokeWidth={isSelected ? 3.5 : isHovered ? 2.4 : 1.5}
                      strokeDasharray={isSelected ? undefined : '5 3'}
                    />
                    {isSelected && (
                      <rect
                        x={pin.x}
                        y={pin.y}
                        width={pin.w}
                        height={pin.h}
                        rx="6"
                        fill="none"
                        stroke={pin.color}
                        strokeWidth="2.5"
                      />
                    )}
                    {(isSelected || isHovered) && (
                      <g transform={`translate(${Math.min(schemaMeta.width - 70, Math.max(70, pin.x + pin.w / 2))}, ${Math.max(14, pin.y - 8)})`}>
                        <rect x="-66" y="-10" width="132" height="17" rx="4" fill="#14181F" />
                        <text
                          y="1.5"
                          textAnchor="middle"
                          className="fill-white text-[9.5px] font-semibold"
                        >
                          {pin.label}
                        </text>
                      </g>
                    )}
                    <title>{pin.label} — нажмите для подробностей</title>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Floating selected hose quick-jump bar inside canvas */}
        {mode === 'explore' && selectedHose && (
          <div className="pointer-events-auto absolute bottom-2 left-1/2 flex max-w-[96%] -translate-x-1/2 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white/95 px-2.5 py-1.5 text-xs shadow-md">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: selectedHose.color }}
            />
            <span className="truncate font-semibold text-[#14181F]">
              <span className="font-mono text-[#64748B]">{selectedHose.code}</span>{' '}
              {selectedHose.name}
            </span>
            {canFocusSelected && (
              <button
                type="button"
                onClick={() => focusOnHose(selectedHose.id)}
                className="shrink-0 rounded border border-[#DCE1E8] bg-white px-2 py-1 font-semibold text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                Фокус
              </button>
            )}
          </div>
        )}
      </div>

      {/* Compact bottom strip for hoses not drawn on the currently selected schema */}
      {extraCoreHoses.length > 0 && mode === 'explore' && (
        <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-[#E2E6EC] bg-white px-2.5 py-1.5 text-xs sm:px-4">
          <span className="shrink-0 text-[11px] text-[#64748B]">Другие линии базы:</span>
          {extraCoreHoses.slice(0, 8).map((h) => {
            const active = selectedHoseId === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onSelectHose(h.id)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-[#F8FAFC] text-[#14181F] hover:bg-[#EEF2F6]'
                }`}
              >
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: h.color }} />
                {h.code}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
