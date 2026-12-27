import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BookOpen, Calculator, Layers, Puzzle, Stethoscope } from 'lucide-react';
import { AssemblySidebar } from './components/AssemblySidebar';
import {
  HoseInspectorPanel,
  type HoseStatus,
} from './components/HoseInspectorPanel';
import { InteractiveDiagramView } from './components/InteractiveDiagramView';
import { DIAGRAM_HOSE_MAP, type SchemaId } from './data/diagramCoords';
import {
  HOSE_MAP,
  HOSE_SCHEMAS,
  VACUUM_HOSES,
  type SubsystemId,
  type VacuumHose,
} from './data/ga16dsData';
import { playSnapSound } from './utils/audio';

const DiagnosticsView = lazy(() =>
  import('./components/DiagnosticsView').then((m) => ({ default: m.DiagnosticsView })),
);
const SpecsView = lazy(() =>
  import('./components/SpecsView').then((m) => ({ default: m.SpecsView })),
);
const HoseCalculatorModal = lazy(() =>
  import('./components/HoseCalculatorModal').then((m) => ({ default: m.HoseCalculatorModal })),
);

const ViewFallback = () => (
  <div className="flex h-full items-center justify-center bg-[#F5F6F8] text-xs font-semibold text-[#64748B]">
    Загрузка…
  </div>
);

type TabId = 'diagram' | 'assembly' | 'diagnostics' | 'specs';

const STORAGE_STATUS = 'ga16ds_hose_statuses_v2';
const STORAGE_NOTES = 'ga16ds_hose_notes_v2';
const STORAGE_ASSEMBLY = 'ga16ds_assembly_u223_v1';

const DIAGRAM_HOSES = VACUUM_HOSES.filter((h) => Boolean(DIAGRAM_HOSE_MAP[h.id]));

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string; icon: typeof Layers }[] = [
  { id: 'diagram', label: 'Схемы (3)', mobileLabel: 'Схемы', icon: Layers },
  { id: 'assembly', label: 'Проверка сборки', mobileLabel: 'Сборка', icon: Puzzle },
  { id: 'diagnostics', label: 'Диагностика', mobileLabel: 'Поиск', icon: Stethoscope },
  { id: 'specs', label: 'Карбюратор и тюнинг', mobileLabel: 'Карб', icon: BookOpen },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('diagram');
  const [activeSchema, setActiveSchema] = useState<SchemaId>('u223a');
  const [selectedHoseId, setSelectedHoseId] = useState<string | null>('H2');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [activeSubsystem, setActiveSubsystem] = useState<SubsystemId | 'all'>('all');
  const [calcOpen, setCalcOpen] = useState(false);

  // Persistent garage checklist & notes
  const [hoseStatuses, setHoseStatuses] = useState<Record<string, HoseStatus>>(() =>
    readJson(STORAGE_STATUS, {}),
  );
  const [hoseNotes, setHoseNotes] = useState<Record<string, string>>(() =>
    readJson(STORAGE_NOTES, {}),
  );

  // Persistent diagram assembly state (18 hoses on U223A 0003)
  const [assembledHoseIds, setAssembledHoseIds] = useState<string[]>(() =>
    readJson(STORAGE_ASSEMBLY, []),
  );
  const [activeAssemblyHoseId, setActiveAssemblyHoseId] = useState<string | null>(() => {
    const saved = readJson<string[]>(STORAGE_ASSEMBLY, []);
    const next = DIAGRAM_HOSES.find((h) => !saved.includes(h.id));
    return next ? next.id : null;
  });
  const [assemblyHintShown, setAssemblyHintShown] = useState(false);
  const [assemblyFeedback, setAssemblyFeedback] = useState<{
    type: 'ok' | 'error' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATUS, JSON.stringify(hoseStatuses));
    } catch {
      // ignore storage quota
    }
  }, [hoseStatuses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NOTES, JSON.stringify(hoseNotes));
    } catch {
      // ignore
    }
  }, [hoseNotes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ASSEMBLY, JSON.stringify(assembledHoseIds));
    } catch {
      // ignore
    }
  }, [assembledHoseIds]);

  const handleSelectHose = useCallback((id: string | null) => {
    setSelectedHoseId(id);
    if (id) setSelectedComponentId(null);
  }, []);

  const handleSelectComponent = useCallback((cid: string | null) => {
    setSelectedComponentId(cid);
    if (cid) setSelectedHoseId(null);
  }, []);

  const handleJumpToDiagram = useCallback((hose: VacuumHose) => {
    const preferredSchema = HOSE_SCHEMAS[hose.id]?.[0] ?? 'u223a';
    setActiveTab('diagram');
    setActiveSchema(preferredSchema);
    setActiveSubsystem('all');
    setSelectedComponentId(null);
    setSelectedHoseId(hose.id);
  }, []);

  const handleSetHoseStatus = useCallback((id: string, status: HoseStatus) => {
    setHoseStatuses((prev) => ({ ...prev, [id]: status }));
  }, []);

  const handleSetHoseNote = useCallback((id: string, note: string) => {
    setHoseNotes((prev) => ({ ...prev, [id]: note }));
  }, []);

  const handleResetChecklist = useCallback(() => {
    setHoseStatuses({});
    setHoseNotes({});
  }, []);

  const completeAssemblyHose = useCallback((hoseId: string) => {
    playSnapSound();
    const hose = HOSE_MAP[hoseId];
    setAssembledHoseIds((prev) => {
      const next = prev.includes(hoseId) ? prev : [...prev, hoseId];
      const remaining = DIAGRAM_HOSES.find((h) => !next.includes(h.id));
      setActiveAssemblyHoseId(remaining ? remaining.id : null);
      return next;
    });
    setAssemblyHintShown(false);
    if (hose) {
      setAssemblyFeedback({
        type: 'ok',
        text: `Верно! ${hose.oemCode} (${hose.name}) установлен на своё место.`,
      });
    }
  }, []);

  const handleChooseActiveAssemblyHose = useCallback((id: string) => {
    setActiveAssemblyHoseId(id);
    setAssemblyHintShown(false);
    setAssemblyFeedback(null);
  }, []);

  const handleResetAssembly = useCallback(() => {
    setAssembledHoseIds([]);
    setActiveAssemblyHoseId(DIAGRAM_HOSES[0]?.id ?? null);
    setAssemblyHintShown(false);
    setAssemblyFeedback(null);
  }, []);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F6F8] text-[#14181F]">
      {/* Top Bar with Android/iOS safe-area inset so nothing touches clock, signal or battery */}
      <header className="safe-top safe-x shrink-0 border-b border-[#DCE1E8] bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 lg:gap-8 lg:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('diagram');
            }}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[#14181F] lg:text-lg"
          >
            Primera GA16DS
          </a>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-semibold transition-colors ${
                    active ? 'text-[#14181F]' : 'text-[#64748B] hover:text-[#14181F]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute right-0 -bottom-[11px] left-0 h-[2px] bg-[#14181F]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#14181F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#27303F] lg:px-4"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span className="sm:hidden">Шланги</span>
            <span className="hidden sm:inline">Подбор шлангов</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="safe-x min-h-0 flex-1 overflow-hidden">
        {(activeTab === 'diagram' || activeTab === 'assembly') && (
          <div className="flex h-full flex-col lg:flex-row">
            <div className="relative h-[54%] min-h-[260px] w-full flex-1 lg:h-full">
              <InteractiveDiagramView
                mode={activeTab === 'assembly' ? 'assembly' : 'explore'}
                activeSchema={activeSchema}
                onChangeSchema={setActiveSchema}
                selectedHoseId={selectedHoseId}
                selectedComponentId={selectedComponentId}
                activeSubsystem={activeSubsystem}
                onSelectHose={handleSelectHose}
                onSelectComponent={(cid) => handleSelectComponent(cid)}
                onChangeSubsystem={(sub) => {
                  setActiveSubsystem(sub);
                  setSelectedHoseId(null);
                  setSelectedComponentId(null);
                }}
                assembledHoseIds={assembledHoseIds}
                activeAssemblyHoseId={activeAssemblyHoseId}
                assemblyHintShown={assemblyHintShown}
                onCompleteAssemblyHose={completeAssemblyHose}
              />
            </div>

            <aside className="h-[46%] w-full shrink-0 border-t border-[#DCE1E8] bg-white lg:h-full lg:w-[385px] lg:border-t-0 lg:border-l">
              {activeTab === 'assembly' ? (
                <AssemblySidebar
                  assembledHoseIds={assembledHoseIds}
                  activeHoseId={activeAssemblyHoseId}
                  hintShown={assemblyHintShown}
                  feedback={assemblyFeedback}
                  onChooseActiveHose={handleChooseActiveAssemblyHose}
                  onToggleHint={() => setAssemblyHintShown((v) => !v)}
                  onAutoConnectCurrent={() => {
                    if (activeAssemblyHoseId) completeAssemblyHose(activeAssemblyHoseId);
                  }}
                  onResetAll={handleResetAssembly}
                />
              ) : (
                <HoseInspectorPanel
                  selectedHoseId={selectedHoseId}
                  selectedComponentId={selectedComponentId}
                  activeSubsystem={activeSubsystem}
                  activeSchema={activeSchema}
                  hoseStatuses={hoseStatuses}
                  onSelectHose={handleSelectHose}
                  onSelectComponent={handleSelectComponent}
                  onChangeSubsystem={(sub) => {
                    setActiveSubsystem(sub);
                    setSelectedHoseId(null);
                    setSelectedComponentId(null);
                  }}
                  onJumpToSchema={(sid) => {
                    setActiveTab('diagram');
                    setActiveSchema(sid);
                  }}
                  onSetHoseStatus={handleSetHoseStatus}
                />
              )}
            </aside>
          </div>
        )}

        {activeTab === 'diagnostics' && (
          <Suspense fallback={<ViewFallback />}>
            <DiagnosticsView
              hoseStatuses={hoseStatuses}
              hoseNotes={hoseNotes}
              onSetHoseStatus={handleSetHoseStatus}
              onSetHoseNote={handleSetHoseNote}
              onResetChecklist={handleResetChecklist}
              onJumpToDiagram={handleJumpToDiagram}
            />
          </Suspense>
        )}

        {activeTab === 'specs' && (
          <Suspense fallback={<ViewFallback />}>
            <SpecsView />
          </Suspense>
        )}
      </main>

      {/* Thumb-friendly Bottom Navigation for Phones (keeps top status bar completely uncluttered) */}
      <nav
        aria-label="Основная навигация"
        className="safe-bottom safe-x shrink-0 border-t border-[#DCE1E8] bg-white md:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  active ? 'text-[#14181F]' : 'text-[#64748B] active:bg-[#F5F6F8]'
                }`}
              >
                <span
                  className={`flex h-6 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[#14181F] text-white' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {calcOpen && (
        <Suspense fallback={null}>
          <HoseCalculatorModal
            open={calcOpen}
            hoseStatuses={hoseStatuses}
            onClose={() => setCalcOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
