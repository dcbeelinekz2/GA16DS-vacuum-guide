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
} from '../data/diagramCoords';
import {
  HOSE_MAP,
  SUBSYSTEMS,
  VACUUM_HOSES,
  type SubsystemId,
} from '../data/ga16dsData';

export interface InteractiveDiagramViewProps {
  mode: 'explore' | 'assembly';
  selectedHoseId: string | null;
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

export const InteractiveDiagramView: React.FC<InteractiveDiagramViewProps> = ({
  mode,
  selectedHoseId,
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
  const [showOverlay, setShowOverlay] = useState(true);
  const [showPartBoxes, setShowPartBoxes] = useState(true);
  const [showHotspots, setShowHotspots] = useState(false);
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

  const assembledSet = useMemo(() => new Set(assembledHoseIds), [assembledHoseIds]);
  const extraCoreHoses = useMemo(
    () => VACUUM_HOSES.filter((h) => !DIAGRAM_HOSE_MAP[h.id]),
    [],
  );

  // Reset assembly endpoint tap when active hose changes
  useEffect(() => {
    setFirstTap(null);
    setWrongFlash(false);
  }, [activeAssemblyHoseId, mode]);

  // Smooth zoom-to-focus when user selects a specific hose from Diagnostics or Inspector
  const focusOnHose = useCallback((hoseId: string | null) => {
    if (!hoseId) return;
    const path = DIAGRAM_HOSE_MAP[hoseId];
    if (!path || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const midX = (path.start[0] + path.end[0]) / 2;
    const midY = (path.start[1] + path.end[1]) / 2;
    const targetScale = 1.65;
    // Normalized offset from diagram center (-0.5..0.5)
    const dx = (DIAGRAM_WIDTH / 2 - midX) / DIAGRAM_WIDTH;
    const dy = (DIAGRAM_HEIGHT / 2 - midY) / DIAGRAM_HEIGHT;
    setScale(targetScale);
    setPan({
      x: dx * rect.width * 0.65 * targetScale,
      y: dy * rect.height * 0.65 * targetScale,
    });
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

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

  return (
    <div className="flex h-full flex-col bg-[#EEF1F5]">
      {/* Top compact toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] bg-white px-3 py-2 lg:px-4">
        {mode === 'explore' ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onChangeSubsystem('all');
                resetView();
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeSubsystem === 'all'
                  ? 'bg-[#14181F] text-white'
                  : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#14181F]'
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeSubsystem === sid
                      ? 'bg-[#14181F] text-white'
                      : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#14181F]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-sm"
                    style={{ backgroundColor: SUBSYSTEMS[sid].color }}
                  />
                  {SUBSYSTEMS[sid].shortName}
                </button>
              ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#14181F]">
            <MousePointerClick className="h-4 w-4 text-[#2563EB]" />
            {activeAssemblyHose ? (
              <span>
                Соедините две точки на схеме:{' '}
                <span className="font-mono text-[#2563EB]">{activeAssemblyHose.oemCode}</span>{' '}
                — {activeAssemblyHose.name}
                {firstTap ? ' (нажмите вторую точку)' : ''}
              </span>
            ) : (
              <span>Все трубки со схемы U223A 0003 собраны!</span>
            )}
          </div>
        )}

        {/* View toggles & Zoom controls */}
        <div className="flex items-center gap-1.5">
          {mode === 'explore' && (
            <>
              <button
                type="button"
                onClick={() => setShowPartBoxes((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
                  showPartBoxes
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-white text-[#4B5563] hover:bg-[#F6F8FB]'
                }`}
                title="Подсвечивать области номеров запчастей"
              >
                Номера
              </button>
              <button
                type="button"
                onClick={() => setShowOverlay((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
                  showOverlay
                    ? 'border-[#DCE1E8] bg-white text-[#14181F] hover:bg-[#F6F8FB]'
                    : 'border-[#E2E6EC] bg-[#F5F6F8] text-[#64748B]'
                }`}
                title="Показать или скрыть подсветку шлангов"
              >
                {showOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{showOverlay ? 'Шланги' : 'Без линий'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHotspots((v) => !v)}
                className={`hidden items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
                  showHotspots
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#E2E6EC] bg-[#F5F6F8] text-[#64748B] hover:text-[#14181F]'
                }`}
                title="Подписи узлов"
              >
                Узлы
              </button>
            </>
          )}
          <div className="flex items-center overflow-hidden rounded-md border border-[#DCE1E8] bg-white">
            <button
              type="button"
              onClick={() => handleZoom(-0.35)}
              className="p-1.5 text-[#374151] hover:bg-[#F1F3F6]"
              aria-label="Уменьшить"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="tabular-nums px-1.5 font-mono text-[11px] font-semibold text-[#14181F]">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoom(0.35)}
              className="p-1.5 text-[#374151] hover:bg-[#F1F3F6]"
              aria-label="Увеличить"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="border-l border-[#E2E6EC] p-1.5 text-[#374151] hover:bg-[#F1F3F6]"
              title="Сбросить масштаб"
              aria-label="Сбросить масштаб"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main interactive canvas over the real factory diagram image */}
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
          {/* Base Layer: exact Nissan FAST factory diagram attached by user */}
          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/image_97292faa.png`}
            alt="Заводская схема вакуумных трубок Nissan Primera P10 GA16DS U223A 0003"
            draggable={false}
            className="block h-auto w-full select-none"
          />

          {/* Interactive Vector Overlay aligned 1:1 to 960x504 PNG pixels */}
          <svg
            viewBox={`0 0 ${DIAGRAM_WIDTH} ${DIAGRAM_HEIGHT}`}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="Интерактивный слой схемы U223A 0003"
          >
            {/* Light dimming layer when one hose is selected so its part number and hose pop clearly */}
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

            {/* Component clickable hotspots */}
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
                    strokeOpacity={0.35}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <title>{hs.label} — нажмите для описания</title>
                </g>
              ))}

            {/* All 18 hoses: subtle path + exact part number highlight box */}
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
                    {/* Colored hose line */}
                    {showOverlay && (
                      <>
                        {/* Wide invisible touch target for effortless finger tap */}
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

                    {/* Part number highlighter box — tap directly on the catalog code */}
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
                            <rect
                              x="-20"
                              y="-8"
                              width="40"
                              height="14"
                              rx="3"
                              fill="#14181F"
                            />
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

                    {/* Endpoint markers on selected/hovered hose */}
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

            {/* Assembly mode target endpoints on the real factory photo */}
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
                      <circle r="18" fill="transparent" />
                      <circle
                        r="11"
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
        </div>

        {/* Floating selected hose quick-jump bar inside canvas */}
        {mode === 'explore' && selectedHose && selectedPath && (
          <div className="pointer-events-auto absolute bottom-3 left-1/2 flex max-w-[95%] -translate-x-1/2 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white/95 px-3 py-1.5 text-xs shadow-md">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: selectedHose.color }}
            />
            <span className="truncate font-semibold text-[#14181F]">
              <span className="font-mono text-[#64748B]">{selectedHose.oemCode}</span>{' '}
              — {selectedHose.name}
            </span>
            <button
              type="button"
              onClick={() => focusOnHose(selectedHose.id)}
              className="shrink-0 rounded border border-[#DCE1E8] px-2 py-0.5 font-semibold text-[#2563EB] hover:bg-[#EFF6FF]"
            >
              Приблизить
            </button>
          </div>
        )}
      </div>

      {/* Compact bottom strip for 3 core engine hoses not drawn on U223A 0003 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E6EC] bg-white px-3 py-2 text-xs lg:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[#64748B]">Не показаны на U223A:</span>
          {extraCoreHoses.map((h) => {
            const active = selectedHoseId === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onSelectHose(h.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-semibold transition-colors ${
                  active
                    ? 'border-[#14181F] bg-[#14181F] text-white'
                    : 'border-[#DCE1E8] bg-[#F8FAFC] text-[#14181F] hover:bg-[#EEF2F6]'
                }`}
              >
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: h.color }} />
                {h.code} ({h.innerDiameterMm} мм)
              </button>
            );
          })}
        </div>
        <span className="hidden text-[11px] text-[#64748B] md:inline">
          Нажмите на номер запчасти или сам шланг · Колесо мыши или два пальца — масштаб
        </span>
      </div>
    </div>
  );
};
