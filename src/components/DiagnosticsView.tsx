import React, { useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import {
  HOSE_MAP,
  SYMPTOM_CASES,
  VACUUM_HOSES,
  type VacuumHose,
} from '../data/ga16dsData';
import type { HoseStatus } from './HoseInspectorPanel';

interface DiagnosticsViewProps {
  hoseStatuses: Record<string, HoseStatus>;
  hoseNotes: Record<string, string>;
  onSetHoseStatus: (id: string, status: HoseStatus) => void;
  onSetHoseNote: (id: string, note: string) => void;
  onResetChecklist: () => void;
  onJumpTo3D: (hose: VacuumHose) => void;
  onJumpTo2D: (hose: VacuumHose) => void;
}

const LEAK_TEST_METHODS = [
  {
    title: '1. Визуальный осмотр и «тест на сгиб» (безопасно, 3 минуты)',
    body: 'На заглушенном моторе аккуратно согните каждую трубку у самого штуцера. Оригинальная резина 1993 года часто трескается именно там, где надета на латунный носик. Любая трещина, задубевшая до хруста резина или свободная посадка без хомута — повод для замены.',
  },
  {
    title: '2. Проверка на заведённом моторе методом пережима',
    body: 'Возьмите плоскогубцы с мягкими накладками или просто пальцы. По очереди пережимайте по одной тонкой трубке (кроме ВУТ тормозов). Если при пережатии определённой трубки плавающие обороты вдруг выровнялись — утечка/подсос именно в ней или в подключённом узле.',
  },
  {
    title: '3. Осторожный тест аэрозолем (только с огнетушителем и на прохладном моторе)',
    body: 'Короткими пшиками очистителя карбюратора сбрызгивайте стыки шлангов, тройники и подошву карбюратора (не лейтe на выпускной коллектор и генератор!). Если в месте пшика обороты заметно подскочили или просели — там подсос воздуха.',
  },
  {
    title: '4. Чтение вакуумметра (если есть манометр разрежения)',
    body: 'Подключите к постоянному вакууму коллектора. Норма для здорового GA16DS на ХХ — ровная стрелка на 55–68 кПа (16–20 inHg). Стрелка ниже 48 кПа — явный подсос воздуха или поздний УОЗ. Быстрая дрожь стрелки — возможен прогар/неплотность клапанов.',
  },
];

export const DiagnosticsView: React.FC<DiagnosticsViewProps> = ({
  hoseStatuses,
  hoseNotes,
  onSetHoseStatus,
  onSetHoseNote,
  onResetChecklist,
  onJumpTo3D,
  onJumpTo2D,
}) => {
  const [selectedSymptomId, setSelectedSymptomId] = useState<string>(SYMPTOM_CASES[0].id);
  const [openGuideIdx, setOpenGuideIdx] = useState<number | null>(0);
  const [subTab, setSubTab] = useState<'symptoms' | 'checklist'>('symptoms');

  const activeSymptom =
    SYMPTOM_CASES.find((s) => s.id === selectedSymptomId) ?? SYMPTOM_CASES[0];

  const stats = {
    ok: VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'ok').length,
    replace: VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'replace').length,
    plugged: VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'plugged').length,
  };

  return (
    <div className="panel-scroll h-full overflow-y-auto bg-[#F5F6F8]">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Header & mode switch */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1E8] pb-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#14181F]">
              Диагностика подсосов и неисправностей
            </h1>
            <p className="text-sm text-[#4B5563]">
              Выберите симптом машины — получите список подозреваемых трубок и пошаговую проверку в гараже.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#E9EDF2] p-1">
            <button
              type="button"
              onClick={() => setSubTab('symptoms')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                subTab === 'symptoms'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#14181F]'
              }`}
            >
              Поиск по симптомам
            </button>
            <button
              type="button"
              onClick={() => setSubTab('checklist')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                subTab === 'checklist'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#14181F]'
              }`}
            >
              Чек-лист ревизии ({stats.ok + stats.replace + stats.plugged}/{VACUUM_HOSES.length})
            </button>
          </div>
        </div>

        {subTab === 'symptoms' ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Symptom list */}
            <div className="space-y-2 lg:col-span-5">
              <p className="text-xs font-semibold text-[#64748B]">Что беспокоит в работе двигателя?</p>
              <div className="divide-y divide-[#E2E6EC] overflow-hidden rounded-xl border border-[#DCE1E8] bg-white">
                {SYMPTOM_CASES.map((sc) => {
                  const isActive = sc.id === activeSymptom.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSelectedSymptomId(sc.id)}
                      className={`block w-full px-4 py-3.5 text-left transition-colors ${
                        isActive ? 'bg-[#14181F] text-white' : 'bg-white text-[#14181F] hover:bg-[#F6F8FB]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{sc.title}</p>
                      <p className={`mt-0.5 text-xs ${isActive ? 'text-slate-300' : 'text-[#64748B]'}`}>
                        {sc.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ranked suspect hoses */}
            <div className="space-y-5 lg:col-span-7">
              <div className="rounded-xl border border-[#DCE1E8] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#14181F]">{activeSymptom.title}</h2>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Проверить в первую очередь ({activeSymptom.suspectHoseIds.length})
                    </p>
                  </div>
                  {activeSymptom.severity === 'high' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Приоритетно
                    </span>
                  )}
                </div>

                <div className="divide-y divide-[#E2E6EC]">
                  {activeSymptom.suspectHoseIds.map((item) => {
                    const hose = HOSE_MAP[item.id];
                    if (!hose) return null;
                    return (
                      <div key={hose.id} className="space-y-2.5 py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-sm"
                              style={{ backgroundColor: hose.color }}
                            />
                            <span className="font-mono text-xs font-bold text-[#64748B]">{hose.code}</span>
                            <span className="text-sm font-bold text-[#14181F]">{hose.name}</span>
                          </div>
                          <span className="text-xs font-semibold text-[#1D4ED8]">{item.likelihood}</span>
                        </div>
                        <p className="text-sm text-[#374151]">{item.note}</p>
                        <p className="rounded-lg bg-[#F8F9FB] px-3 py-2 text-xs leading-relaxed text-[#4B5563]">
                          <Wrench className="mr-1.5 inline h-3.5 w-3.5 text-[#64748B]" />
                          <strong>Как проверить:</strong> {hose.howToCheck}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => onJumpTo2D(hose)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#14181F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27303F]"
                          >
                            <Box className="h-3.5 w-3.5" />
                            Показать на схеме U223A
                          </button>
                          <span className="ml-auto font-mono text-xs tabular-nums text-[#64748B]">
                            Ø {hose.innerDiameterMm} мм · {hose.lengthCm * 10} мм
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Extra checks beyond vacuum hoses */}
                <div className="mt-2 border-t border-[#E2E6EC] pt-4">
                  <p className="mb-2 text-xs font-semibold text-[#64748B]">
                    Что ещё проверить кроме самих трубок
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#374151]">
                    {activeSymptom.extraChecks.map((chk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#94A3B8]" />
                        <span>{chk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* DIY leak test guide accordion */}
              <div className="rounded-xl border border-[#DCE1E8] bg-white">
                <div className="border-b border-[#E2E6EC] px-5 py-3.5">
                  <h3 className="text-sm font-bold text-[#14181F]">
                    Как найти подсос воздуха своими руками
                  </h3>
                </div>
                <div className="divide-y divide-[#E2E6EC]">
                  {LEAK_TEST_METHODS.map((m, idx) => {
                    const isOpen = openGuideIdx === idx;
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() => setOpenGuideIdx(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-sm font-semibold text-[#14181F] hover:bg-[#F8F9FB]"
                        >
                          <span>{m.title}</span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-4 text-sm leading-relaxed text-[#4B5563]">
                            {m.body}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Interactive Garage Inspection Checklist */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE1E8] bg-white px-5 py-4">
              <div className="flex flex-wrap items-center gap-5 text-sm tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                  <CheckCircle2 className="h-4 w-4" />
                  Целых: {stats.ok}
                </span>
                <span className="font-semibold text-[#DC2626]">
                  К замене: {stats.replace}
                </span>
                <span className="font-semibold text-[#D97706]">
                  Заглушено: {stats.plugged}
                </span>
              </div>
              <button
                type="button"
                onClick={onResetChecklist}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#DC2626]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Очистить отметки
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#DCE1E8] bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead className="border-b border-[#E2E6EC] bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Трубка</th>
                    <th className="px-4 py-3">Размер</th>
                    <th className="px-4 py-3">Состояние</th>
                    <th className="px-4 py-3">Личная заметка</th>
                    <th className="px-4 py-3 text-right">Просмотр</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC]">
                  {VACUUM_HOSES.map((h) => {
                    const st = hoseStatuses[h.id] ?? 'unknown';
                    return (
                      <tr key={h.id} className="hover:bg-[#FAFBFD]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-sm"
                              style={{ backgroundColor: h.color }}
                            />
                            <div>
                              <p className="font-semibold text-[#14181F]">
                                <span className="mr-1.5 font-mono text-xs text-[#64748B]">{h.code}</span>
                                {h.name}
                              </p>
                              <p className="text-xs text-[#64748B]">
                                {h.fromLabel.split('·')[0].trim()} → {h.toLabel.split('·')[0].trim()}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs whitespace-nowrap tabular-nums text-[#374151]">
                          Ø {h.innerDiameterMm} мм · ~{h.lengthCm} см
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={st}
                            onChange={(e) => onSetHoseStatus(h.id, e.target.value as HoseStatus)}
                            aria-label={`Статус трубки ${h.code}`}
                            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold outline-none ${
                              st === 'replace'
                                ? 'border-red-300 bg-red-50 text-red-900'
                                : st === 'ok'
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                  : st === 'plugged'
                                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                                    : 'border-[#DCE1E8] bg-white text-[#374151]'
                            }`}
                          >
                            <option value="unknown">Не проверено</option>
                            <option value="ok">Целая</option>
                            <option value="replace">Требует замены</option>
                            <option value="plugged">Заглушена</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={hoseNotes[h.id] ?? ''}
                            onChange={(e) => onSetHoseNote(h.id, e.target.value)}
                            placeholder="Например: трещина у тройника..."
                            className="w-full rounded-md border border-[#E2E6EC] bg-[#F8F9FB] px-2.5 py-1.5 text-xs text-[#14181F] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onJumpTo3D(h)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#DCE1E8] bg-white px-2.5 py-1 text-xs font-semibold text-[#14181F] hover:bg-[#F1F3F6]"
                          >
                            Схема
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
