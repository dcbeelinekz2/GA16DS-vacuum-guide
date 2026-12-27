import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Info,
  Wrench,
} from 'lucide-react';
import { SCHEMAS, type SchemaId } from '../data/diagramCoords';
import { ENGINE_COMPONENTS, PORT_ANCHORS } from '../data/engineCoords';
import {
  HOSE_MAP,
  HOSE_SCHEMAS,
  SUBSYSTEMS,
  VACUUM_HOSES,
  type SubsystemId,
} from '../data/ga16dsData';

export type HoseStatus = 'unknown' | 'ok' | 'replace' | 'plugged';

interface HoseInspectorPanelProps {
  selectedHoseId: string | null;
  selectedComponentId: string | null;
  activeSubsystem: SubsystemId | 'all';
  activeSchema: SchemaId;
  hoseStatuses: Record<string, HoseStatus>;
  onSelectHose: (id: string | null) => void;
  onSelectComponent: (id: string | null) => void;
  onChangeSubsystem: (sub: SubsystemId | 'all') => void;
  onJumpToSchema: (schema: SchemaId) => void;
  onSetHoseStatus: (id: string, status: HoseStatus) => void;
}

const STATUS_OPTIONS: { value: HoseStatus; label: string }[] = [
  { value: 'unknown', label: 'Не провер.' },
  { value: 'ok', label: 'Целая' },
  { value: 'replace', label: 'Заменить' },
  { value: 'plugged', label: 'Заглушена' },
];

export const HoseInspectorPanel: React.FC<HoseInspectorPanelProps> = ({
  selectedHoseId,
  selectedComponentId,
  activeSubsystem,
  activeSchema,
  hoseStatuses,
  onSelectHose,
  onSelectComponent,
  onChangeSubsystem,
  onJumpToSchema,
  onSetHoseStatus,
}) => {
  const selectedHose = selectedHoseId ? HOSE_MAP[selectedHoseId] : null;
  const selectedComponent = selectedComponentId ? ENGINE_COMPONENTS[selectedComponentId] : null;

  const filteredHoses =
    activeSubsystem === 'all'
      ? VACUUM_HOSES
      : VACUUM_HOSES.filter((h) => h.subsystem === activeSubsystem);

  // Selected HOSE detail view
  if (selectedHose) {
    const sub = SUBSYSTEMS[selectedHose.subsystem];
    const currentStatus: HoseStatus = hoseStatuses[selectedHose.id] ?? 'unknown';

    return (
      <div className="panel-scroll flex h-full flex-col overflow-y-auto bg-white">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E6EC] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={() => onSelectHose(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4B5563] transition-colors hover:text-[#14181F]"
          >
            <ChevronLeft className="h-4 w-4" />
            Ко всем трубкам
          </button>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#64748B]">
            {selectedHose.code} · {selectedHose.oemCode}
          </span>
        </div>

        <div className="space-y-5 p-5">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: selectedHose.color }}
                aria-hidden="true"
              />
              <span>{sub.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#14181F]">{selectedHose.importanceLabel}</span>
            </div>
            <h2 className="text-lg leading-snug font-bold text-[#14181F]">{selectedHose.name}</h2>
            {(HOSE_SCHEMAS[selectedHose.id] ?? []).length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-medium text-[#64748B]">На схемах:</span>
                {(HOSE_SCHEMAS[selectedHose.id] ?? []).map((sid) => {
                  const isCurr = activeSchema === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => onJumpToSchema(sid)}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        isCurr
                          ? 'border-[#14181F] bg-[#14181F] text-white'
                          : 'border-[#DCE1E8] bg-[#F8FAFC] text-[#2563EB] hover:bg-[#EFF6FF]'
                      }`}
                    >
                      {SCHEMAS[sid].shortLabel}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Connection route */}
          <div className="space-y-2 border-y border-[#E2E6EC] py-4">
            <p className="text-xs font-semibold text-[#64748B]">Куда подключается</p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#64748B]">ОТ</span>
                <span className="font-medium text-[#14181F]">{selectedHose.fromLabel}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                <span className="font-medium text-[#14181F]">{selectedHose.toLabel}</span>
              </div>
            </div>
            <p className="pt-1 text-xs text-[#64748B]">Тип: {selectedHose.vacuumType}</p>
          </div>

          {/* Physical Specs Table */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-[#E2E6EC] pb-4 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Внутренний Ø</p>
              <p className="font-mono font-semibold tabular-nums text-[#14181F]">
                {selectedHose.innerDiameterMm} мм
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Заводская длина</p>
              <p className="font-mono font-semibold tabular-nums text-[#14181F]">
                {selectedHose.lengthCm * 10} мм ({selectedHose.lengthCm} см)
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-[#64748B]">Код по схеме / Материал</p>
              <p className="font-medium text-[#14181F]">
                <span className="mr-2 font-mono text-xs font-semibold text-[#1D4ED8]">{selectedHose.oemCode}</span>
                {selectedHose.material}
              </p>
            </div>
          </div>

          {/* Beginner status selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#64748B]">Отметка в гараже (сохраняется)</p>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#F1F3F6] p-1">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSetHoseStatus(selectedHose.id, opt.value)}
                  className={`rounded-md px-1.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    currentStatus === opt.value
                      ? opt.value === 'replace'
                        ? 'bg-[#DC2626] text-white'
                        : opt.value === 'ok'
                          ? 'bg-[#059669] text-white'
                          : opt.value === 'plugged'
                            ? 'bg-[#D97706] text-white'
                            : 'bg-white text-[#14181F] shadow-sm'
                      : 'text-[#4B5563] hover:text-[#14181F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {selectedHose.plugForTiming && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Важно для УОЗ:</strong> при выставлении зажигания стробоскопом снимите и временно заглушите эту трубку.
              </span>
            </div>
          )}

          {/* Prose explanations */}
          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h3 className="mb-1 text-xs font-semibold text-[#64748B]">Зачем нужна</h3>
              <p className="text-[#1F2937]">{selectedHose.purpose}</p>
            </div>
            <div>
              <h3 className="mb-1 text-xs font-semibold text-[#B91C1C]">Если порвана или слетела</h3>
              <p className="text-[#1F2937]">{selectedHose.symptomIfBroken}</p>
            </div>
            <div>
              <h3 className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                <Wrench className="h-3.5 w-3.5" />
                Как проверить за 1 минуту
              </h3>
              <p className="text-[#1F2937]">{selectedHose.howToCheck}</p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8F9FB] p-3.5">
              <h3 className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#14181F]">
                <Info className="h-3.5 w-3.5 text-[#2563EB]" />
                Совет новичку
              </h3>
              <p className="text-xs leading-relaxed text-[#374151]">{selectedHose.beginnerTip}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Selected ENGINE COMPONENT view
  if (selectedComponent) {
    const relatedHoses = VACUUM_HOSES.filter(
      (h) =>
        PORT_ANCHORS[h.fromPortId]?.componentId === selectedComponent.id ||
        PORT_ANCHORS[h.toPortId]?.componentId === selectedComponent.id,
    );

    return (
      <div className="panel-scroll flex h-full flex-col overflow-y-auto bg-white">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E6EC] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={() => onSelectComponent(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4B5563] transition-colors hover:text-[#14181F]"
          >
            <ChevronLeft className="h-4 w-4" />
            Ко всем трубкам
          </button>
          <span className="font-mono text-xs text-[#64748B]">
            {selectedComponent.oemCode ?? 'Узел двигателя'}
          </span>
        </div>

        <div className="space-y-5 p-5">
          <div className="space-y-2">
            <h2 className="text-lg leading-snug font-bold text-[#14181F]">{selectedComponent.name}</h2>
            <p className="text-sm leading-relaxed text-[#374151]">{selectedComponent.description}</p>
          </div>

          <div className="rounded-lg border border-[#E2E6EC] bg-[#F8F9FB] p-3.5 text-xs leading-relaxed text-[#374151]">
            <strong className="text-[#14181F]">Совет: </strong>
            {selectedComponent.beginnerTip}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#64748B]">
              Подключённые трубки ({relatedHoses.length})
            </p>
            <div className="divide-y divide-[#E2E6EC] border-y border-[#E2E6EC]">
              {relatedHoses.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSelectHose(h.id)}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-[#F8F9FB]"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: h.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#64748B]">{h.code}</span>
                      <span className="truncate text-sm font-semibold text-[#14181F]">{h.name}</span>
                    </div>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {h.oemCode} · Ø {h.innerDiameterMm} мм · {h.lengthCm * 10} мм
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Subsystem filter + full clickable list of 21 hoses
  const checkedCount = VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'ok').length;
  const replaceCount = VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'replace').length;

  return (
    <div className="panel-scroll flex h-full flex-col overflow-y-auto bg-white">
      <div className="border-b border-[#E2E6EC] px-5 py-4">
        <h2 className="text-base font-bold text-[#14181F]">
          Единая база ({VACUUM_HOSES.length} линий)
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Сверено по всем 3 схемам: FAST U223A, общей цветной GIW и ECCS+EGR.
        </p>
        {(checkedCount > 0 || replaceCount > 0) && (
          <p className="mt-2 text-xs text-[#4B5563] tabular-nums">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#059669]" />
            Целых: {checkedCount}
            <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">·</span>
            К замене: {replaceCount}
          </p>
        )}

        {/* Subsystem filter buttons */}
        <div className="mt-3 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => onChangeSubsystem('all')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              activeSubsystem === 'all'
                ? 'bg-[#14181F] text-white'
                : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#14181F]'
            }`}
          >
            Все
          </button>
          {(Object.keys(SUBSYSTEMS) as SubsystemId[]).map((sid) => (
            <button
              key={sid}
              type="button"
              onClick={() => onChangeSubsystem(sid)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                activeSubsystem === sid
                  ? 'bg-[#14181F] text-white'
                  : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#14181F]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: SUBSYSTEMS[sid].color }}
                aria-hidden="true"
              />
              {SUBSYSTEMS[sid].shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#E2E6EC]">
        {filteredHoses.map((h) => {
          const st = hoseStatuses[h.id] ?? 'unknown';
          const statusLabel =
            st === 'ok' ? 'Целая' : st === 'replace' ? 'Заменить' : st === 'plugged' ? 'Заглушена' : null;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelectHose(h.id)}
              className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#F6F8FB]"
            >
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: h.color }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#14181F]">
                    <span className="mr-1.5 font-mono text-xs text-[#64748B]">{h.code}</span>
                    {h.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#64748B]">
                    Ø{h.innerDiameterMm}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                  ~{h.lengthCm} см
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {h.importanceLabel}
                  {statusLabel && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span
                        className={
                          st === 'replace'
                            ? 'font-semibold text-[#DC2626]'
                            : st === 'ok'
                              ? 'font-semibold text-[#059669]'
                              : 'font-semibold text-[#D97706]'
                        }
                      >
                        {statusLabel}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
