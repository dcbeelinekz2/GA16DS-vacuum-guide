import React, { useMemo, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { VACUUM_HOSES } from '../data/ga16dsData';
import type { HoseStatus } from './HoseInspectorPanel';

interface HoseCalculatorModalProps {
  open: boolean;
  hoseStatuses: Record<string, HoseStatus>;
  onClose: () => void;
}

export const HoseCalculatorModal: React.FC<HoseCalculatorModalProps> = ({
  open,
  hoseStatuses,
  onClose,
}) => {
  const [scope, setScope] = useState<'all' | 'replace'>('all');
  const [marginPct, setMarginPct] = useState<number>(25);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => {
    const list =
      scope === 'replace'
        ? VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'replace')
        : VACUUM_HOSES;

    const byDia: Record<number, { cm: number; hoses: string[]; note: string }> = {
      4: { cm: 0, hoses: [], note: 'Силиконовый вакуумный шланг (стенка 2–3 мм, оригинал ~3.5 мм)' },
      6: { cm: 0, hoses: [], note: 'Маслобензостойкий (МБС) — для 22320N и 22320M/14912M на адсорбере 14950' },
      8: { cm: 0, hoses: [], note: 'Маслобензостойкий (МБС) для вентиляции PCV' },
      10: { cm: 0, hoses: [], note: 'Строго толстостенный армированный вакуумный для ВУТ' },
    };

    let clamps = 0;
    let tees = 0;

    list.forEach((h) => {
      if (h.id === 'T_AIV_AIR') return; // Thick corrugated air duct to exhaust, not a vacuum rubber hose
      byDia[h.innerDiameterMm].cm += h.lengthCm;
      byDia[h.innerDiameterMm].hoses.push(h.oemCode);
      clamps += h.clampCount;
      tees += h.teeCount;
    });

    const rows = [4, 6, 8, 10]
      .map((dia) => {
        const rawCm = byDia[dia].cm;
        const withMarginM = Math.ceil(((rawCm * (1 + marginPct / 100)) / 100) * 2) / 2; // round up to 0.5m
        return {
          dia,
          rawCm,
          buyMeters: rawCm > 0 ? Math.max(withMarginM, 0.5) : 0,
          hoses: byDia[dia].hoses,
          note: byDia[dia].note,
        };
      })
      .filter((r) => r.rawCm > 0);

    return { rows, clamps, tees, count: list.length };
  }, [scope, marginPct, hoseStatuses]);

  if (!open) return null;

  const replaceCount = VACUUM_HOSES.filter((h) => hoseStatuses[h.id] === 'replace').length;

  const handleCopy = () => {
    const lines = [
      `Список шлангов Nissan Primera P10 GA16DS (1993) [запас +${marginPct}%]:`,
      ...summary.rows.map(
        (r) => `- Ø ${r.dia} мм: ${r.buyMeters.toFixed(1)} м (${r.hoses.join(', ')}) — ${r.note}`,
      ),
      `- Пружинные хомуты (под диаметр): ~${summary.clamps} шт.`,
      summary.tees > 0 ? `- Тройники пластиковые/латунные 4 мм: ${summary.tees} шт.` : '',
      '- Примечание: трубки 22320N и 22320M/14912M (Ø6 мм) брать маслобензостойкие (МБС), ВУТ (Ø10 мм) — армированный.',
    ].filter(Boolean);

    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="safe-top safe-bottom fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="calc-title"
    >
      <div
        className="panel-scroll max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#DCE1E8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
          <div>
            <h2 id="calc-title" className="text-lg font-bold text-[#14181F]">
              Калькулятор покупки шлангов
            </h2>
            <p className="text-xs text-[#64748B]">
              Метраж по внутреннему диаметру с запасом на подрезку
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F3F6] hover:text-[#14181F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-lg bg-[#F1F3F6] p-1">
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  scope === 'all' ? 'bg-white text-[#14181F] shadow-sm' : 'text-[#4B5563]'
                }`}
              >
                Полная замена
              </button>
              <button
                type="button"
                onClick={() => setScope('replace')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  scope === 'replace' ? 'bg-white text-[#14181F] shadow-sm' : 'text-[#4B5563]'
                }`}
              >
                Только «Заменить» ({replaceCount})
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#4B5563]">
              <span>Запас:</span>
              {[15, 25, 35].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setMarginPct(pct)}
                  className={`rounded px-2 py-1 font-mono font-semibold tabular-nums ${
                    marginPct === pct
                      ? 'bg-[#14181F] text-white'
                      : 'bg-[#F1F3F6] text-[#4B5563] hover:text-[#14181F]'
                  }`}
                >
                  +{pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Calculated rows */}
          {summary.rows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F9FB] px-4 py-8 text-center text-sm text-[#64748B]">
              В разделе «Диагностика → Чек-лист» пока нет трубок со статусом «Требует замены». Переключитесь на «Полная замена» или отметьте нужные трубки.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E6EC] rounded-lg border border-[#E2E6EC]">
              {summary.rows.map((row) => (
                <div key={row.dia} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-[#14181F]">
                      Внутренний диаметр Ø {row.dia} мм
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">{row.note}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#4B5563]">
                      Трубки: {row.hoses.join(', ')} (чисто ~{row.rawCm} см)
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-lg font-bold tabular-nums text-[#1D4ED8]">
                      {row.buyMeters.toFixed(1)} м
                    </p>
                    <p className="text-[11px] text-[#64748B]">с запасом</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {summary.rows.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8F9FB] px-4 py-3 text-xs text-[#374151] tabular-nums">
              <span>
                Пружинные хомуты: <strong>~{summary.clamps} шт.</strong>
              </span>
              <span>
                Тройники 4 мм: <strong>{summary.tees} шт.</strong>
              </span>
              <span className="text-[#64748B]">Округление кратно 0.5 м</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DCE1E8] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F6F8FB]"
            >
              Закрыть
            </button>
            <button
              type="button"
              disabled={summary.rows.length === 0}
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14181F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#27303F] disabled:opacity-40"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Скопировано!' : 'Скопировать список'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
