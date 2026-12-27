import React from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { DIAGRAM_HOSE_MAP } from '../data/diagramCoords';
import { HOSE_MAP, VACUUM_HOSES, type VacuumHose } from '../data/ga16dsData';

interface AssemblySidebarProps {
  assembledHoseIds: string[];
  activeHoseId: string | null;
  hintShown: boolean;
  feedback: { type: 'ok' | 'error' | 'info'; text: string } | null;
  onChooseActiveHose: (id: string) => void;
  onToggleHint: () => void;
  onAutoConnectCurrent: () => void;
  onResetAll: () => void;
}

const DIAGRAM_HOSES = VACUUM_HOSES.filter((h) => Boolean(DIAGRAM_HOSE_MAP[h.id]));

export const AssemblySidebar: React.FC<AssemblySidebarProps> = ({
  assembledHoseIds,
  activeHoseId,
  hintShown,
  feedback,
  onChooseActiveHose,
  onToggleHint,
  onAutoConnectCurrent,
  onResetAll,
}) => {
  const assembledSet = new Set(assembledHoseIds);
  const activeHose: VacuumHose | null = activeHoseId ? HOSE_MAP[activeHoseId] : null;
  const doneCount = DIAGRAM_HOSES.filter((h) => assembledSet.has(h.id)).length;
  const totalCount = DIAGRAM_HOSES.length;
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <div className="panel-scroll flex h-full flex-col overflow-y-auto bg-white">
      <div className="border-b border-[#E2E6EC] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#14181F]">Тренажёр по U223A 0003</h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#1D4ED8]">
            {doneCount} / {totalCount}
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E9EDF2]">
          <div
            className="h-full rounded-full bg-[#059669] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
          Выберите трубку ниже, затем нажмите два жёлтых кружка (оба конца) прямо на заводской схеме. Прогресс сохраняется.
        </p>
      </div>

      {/* Active task card */}
      {activeHose ? (
        <div className="space-y-3 border-b border-[#E2E6EC] bg-[#F8FAFC] px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: activeHose.color }}
            />
            <span className="font-mono font-semibold text-[#14181F]">{activeHose.oemCode}</span>
            <span>·</span>
            <span>Ø {activeHose.innerDiameterMm} мм</span>
            <span>·</span>
            <span>{activeHose.lengthCm * 10} мм</span>
          </div>
          <p className="text-sm font-bold text-[#14181F]">{activeHose.name}</p>

          <div className="space-y-1 text-xs text-[#374151]">
            <p>
              <strong>Откуда:</strong> {activeHose.fromLabel}
            </p>
            <p>
              <strong>Куда:</strong> {activeHose.toLabel}
            </p>
          </div>

          {feedback && (
            <p
              className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : feedback.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onToggleHint}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                hintShown
                  ? 'border-amber-300 bg-amber-100 text-amber-900'
                  : 'border-[#DCE1E8] bg-white text-[#374151] hover:bg-[#F1F3F6]'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              {hintShown ? 'Скрыть линию' : 'Подсказать трассу'}
            </button>
            <button
              type="button"
              onClick={onAutoConnectCurrent}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14181F] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#27303F]"
            >
              <Eye className="h-3.5 w-3.5" />
              Показать сразу
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 border-b border-[#E2E6EC] bg-emerald-50 px-5 py-5">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Отлично! Все {totalCount} линий схемы U223A 0003 собраны.
          </p>
          <p className="text-xs leading-relaxed text-emerald-900/80">
            Теперь вы безошибочно находите каждую трубку на оригинальной схеме Nissan Primera P10 GA16DS.
          </p>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Пройти заново
          </button>
        </div>
      )}

      {/* Checklist of all 18 hoses on U223A 0003 */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <span className="text-xs font-semibold text-[#64748B]">Трубки на фото ({totalCount})</span>
        {doneCount > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
          >
            <RotateCcw className="h-3 w-3" />
            Сбросить
          </button>
        )}
      </div>
      <div className="divide-y divide-[#E2E6EC] border-t border-[#E2E6EC]">
        {DIAGRAM_HOSES.map((h) => {
          const isDone = assembledSet.has(h.id);
          const isActive = activeHoseId === h.id;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => !isDone && onChooseActiveHose(h.id)}
              className={`flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors ${
                isActive
                  ? 'bg-amber-50'
                  : isDone
                    ? 'bg-white opacity-70'
                    : 'bg-white hover:bg-[#F6F8FB]'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
              ) : (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: h.color }}
                />
              )}
              <span
                className={`min-w-0 flex-1 truncate text-xs font-semibold ${
                  isDone ? 'text-[#64748B] line-through' : 'text-[#14181F]'
                }`}
              >
                <span className="mr-1.5 font-mono text-[#64748B]">{h.oemCode}</span>
                {h.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
