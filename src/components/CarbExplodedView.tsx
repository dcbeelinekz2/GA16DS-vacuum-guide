import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  Wrench,
} from 'lucide-react';

interface ExplodedPart {
  num: number;
  group: 'I. Крышка' | 'II. Средний корпус' | 'III. Дроссельный узел';
  name: string;
  fastHint: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  color: string;
  role: string;
  check: string;
  upgrade: string;
  warning?: string;
}

const EXPLODED_PARTS: ExplodedPart[] = [
  {
    num: 1,
    group: 'I. Крышка',
    name: 'Воздушная заслонка и автоподсос',
    fastHint: 'FAST 16010 / Choke Housing',
    x: 205,
    y: 78,
    lx: 68,
    ly: 58,
    color: '#2563EB',
    role: 'Обеспечивает богатую смесь при холодном пуске и плавное открытие по мере прогрева биметаллической спирали.',
    check: 'После полного прогрева заслонка обязана стоять строго вертикально. Проверьте вакуумную диафрагму пуска — шток должен держать вакуум.',
    upgrade: 'Промойте оси тяг и нанесите каплю сухой тефлоновой смазки (не густое масло — на него налипает пыль!).',
  },
  {
    num: 2,
    group: 'I. Крышка',
    name: 'Штуцер подачи и сетчатый фильтр',
    fastHint: 'Banjo bolt / Inlet filter screen',
    x: 342,
    y: 80,
    lx: 486,
    ly: 56,
    color: '#D97706',
    role: 'Фильтрует мелкий мусор и ржавчину из бензобака прямо на входе топлива в поплавковую камеру.',
    check: 'Продуйте и осмотрите на просвет. Забитая сеточка — частая причина, почему мотор глохнет или «тупит» на высоких оборотах.',
    upgrade: 'Поставьте свежий прозрачный топливный фильтр на магистрали до бензонасоса, чтобы сеточка в карбюраторе оставалась чистой.',
  },
  {
    num: 3,
    group: 'I. Крышка',
    name: 'Главная прокладка крышки',
    fastHint: 'Bowl cover gasket',
    x: 268,
    y: 132,
    lx: 68,
    ly: 124,
    color: '#64748B',
    role: 'Герметизирует поплавковую камеру и разделяет воздушные и вакуумные каналы между крышкой и корпусом.',
    check: 'Старая прокладка усыхает, расслаивается и даёт внутренние перетечки воздуха/топлива.',
    upgrade: 'Меняйте на новую бензостойкую (этанолостойкую) прокладку из ремкомплекта. НЕ мажьте силиконовым герметиком — ошмётки забьют жиклёры!',
    warning: 'Если крышка прикипела — не поддевайте отвёрткой в стык! Постучите резиновым или пластиковым молотком.',
  },
  {
    num: 4,
    group: 'I. Крышка',
    name: 'Поплавок, ось и язычок',
    fastHint: 'Float & pin (16010)',
    x: 242,
    y: 108,
    lx: 486,
    ly: 104,
    color: '#0EA5E9',
    role: 'Поддерживает стабильный уровень бензина в поплавковой камере.',
    check: 'Проверьте герметичность поплавка (встряхните — внутри не должно плескаться) и отсутствие люфта на оси.',
    upgrade: 'Ориентир сухой высоты: 11–13 мм (перевёрнутая крышка), но финальная проверка — уровень строго по центру смотрового окошка.',
  },
  {
    num: 5,
    group: 'I. Крышка',
    name: 'Игольчатый клапан и седло',
    fastHint: 'Needle & seat assembly',
    x: 312,
    y: 104,
    lx: 486,
    ly: 142,
    color: '#DC2626',
    role: 'Перекрывает подачу бензина, когда уровень в камере достигает нормы.',
    check: 'Осмотрите конус иглы под лупой: кольцевая выработка = не держит уровень, перелив, чёрный дым и расход.',
    upgrade: 'Всегда меняйте парой (игла + седло) и обязательно ставьте новое медное/фибровое колечко под седло.',
  },
  {
    num: 6,
    group: 'II. Средний корпус',
    name: 'Плунжер ускорительного насоса',
    fastHint: 'Pump plunger / FAST 16143',
    x: 184,
    y: 204,
    lx: 68,
    ly: 184,
    color: '#EA580C',
    role: 'При резком нажатии на газ впрыскивает дополнительную порцию топлива в 1-ю камеру, убирая провал.',
    check: 'Проверьте манжету/диафрагму на трещины и отсутствие люфта в тяге рычага 16143.',
    upgrade: 'Поставьте эластичную манжету из качественного ремкомплекта и проверьте ровную тонкую струю прямо в диффузор (не на стенку!).',
  },
  {
    num: 7,
    group: 'II. Средний корпус',
    name: 'Шарик, пружинка и грузик УН',
    fastHint: 'Intake check ball + weight',
    x: 218,
    y: 222,
    lx: 68,
    ly: 230,
    color: '#E11D48',
    role: 'Обратный клапан ускорительного насоса: не даёт топливу уходить обратно в камеру при резком нажатии газа.',
    check: 'При потере или перепутаном порядке пропадает резкий отклик — появляются сильные провалы при разгоне.',
    upgrade: 'Сборка СТРОГО снизу вверх: шарик на дно → пружинка → грузик/шток сверху.',
    warning: 'Переворачивайте корпус ТОЛЬКО над чистым лотком или тряпкой — эти мелкие детали легко улетают!',
  },
  {
    num: 8,
    group: 'II. Средний корпус',
    name: 'Клапан мощности (Power Valve)',
    fastHint: 'Power valve / diaphragm',
    x: 264,
    y: 244,
    lx: 68,
    ly: 276,
    color: '#9333EA',
    role: 'Обогащает смесь при высокой нагрузке (низком вакууме в коллекторе), например при обгоне или подъёме.',
    check: 'Пробитая мембрана клапана мощности постоянно подсасывает лишний бензин прямо в обход жиклёров — расход взлетает до 13–15 л!',
    upgrade: 'При любой переборке проверяйте мембрану вакуумом; если задубела или есть микродырка — ставьте новую бензостойкую.',
  },
  {
    num: 9,
    group: 'II. Средний корпус',
    name: 'Жиклёры ГТЖ и ГВЖ (1 и 2 кам.)',
    fastHint: 'Main / slow fuel & air jets',
    x: 288,
    y: 204,
    lx: 486,
    ly: 190,
    color: '#059669',
    role: 'Дозируют точную пропорцию топлива и воздуха в первичной и вторичной камерах.',
    check: 'Записывайте и фотографируйте маркировку каждого жиклёра перед выкручиванием! Подбирайте шлицевую отвёртку строго по ширине шлица.',
    upgrade: 'Чистите ТОЛЬКО карбклинером и сжатым воздухом. Никаких стальных проволок, иголок и свёрл — они необратимо растачивают калибр!',
    warning: 'Плохо затянутый топливный жиклёр пропускает бензин мимо резьбы и вызывает жёсткий перелив.',
  },
  {
    num: 10,
    group: 'II. Средний корпус',
    name: 'Эмульсионные трубки и окошко',
    fastHint: 'Emulsion tube / sight glass',
    x: 316,
    y: 222,
    lx: 486,
    ly: 234,
    color: '#0284C7',
    role: 'Смешивают бензин с воздухом в пену (эмульсию) для ровного распыления; окошко показывает реальный уровень топлива.',
    check: 'Продуйте боковые отверстия трубок — от старого топлива там образуется зеленоватый налёт.',
    upgrade: 'Очистите стекло смотрового окошка с обеих сторон, чтобы уровень топлива было видно без фонарика.',
  },
  {
    num: 11,
    group: 'II. Средний корпус',
    name: 'Электроклапаны ХХ и ECCS',
    fastHint: 'Anti-dieseling & feedback solenoid',
    x: 358,
    y: 208,
    lx: 486,
    ly: 278,
    color: '#CA8A04',
    role: 'Клапан отсечки ХХ глушит топливо при выключении зажигания; клапан коррекции ECCS дозирует смесь по сигналу лямбда-зонда.',
    check: 'Подайте 12 В (или включите зажигание) — оба должны чётко щёлкать. Проверьте уплотнительные колечки O-ring.',
    upgrade: 'Не замачивайте катушки электроклапанов в агрессивном очистителе — промойте только иглу и посадочный канал.',
  },
  {
    num: 12,
    group: 'II. Средний корпус',
    name: 'Вакуумный привод 2-й камеры',
    fastHint: 'Secondary diaphragm',
    x: 374,
    y: 244,
    lx: 486,
    ly: 320,
    color: '#7C3AED',
    role: 'Плавно открывает дроссель второй камеры под большой нагрузкой за счёт разрежения.',
    check: 'Потяните вакуум ртом через чистый шланг — шток должен полностью втянуться и не отпускать.',
    upgrade: 'После чистки обязательно проверьте, что заслонка 2-й камеры полностью закрывается без закусывания (иначе ХХ улетит на 3000+ об/мин).',
  },
  {
    num: 13,
    group: 'III. Дроссельный узел',
    name: 'Заслонки, ось и винт качества',
    fastHint: 'FAST 16134 / 16144 / 16145',
    x: 268,
    y: 318,
    lx: 68,
    ly: 342,
    color: '#1D4ED8',
    role: 'Регулируют подачу воздуха и состав смеси на холостом ходу. Винт качества (16144) с пружинкой находится с тыльной стороны.',
    check: 'Покачайте ось дроссельной заслонки вверх-вниз! Люфт > 0.2–0.3 мм — скрытый подсос воздуха, который не даёт настроить ровный ХХ.',
    upgrade: 'Лучший капремонт старого Hitachi — завтуливание изношенных отверстий корпуса бронзовыми втулками (вал ~8 мм, обязательно замерить штангеном!).',
    warning: 'Винтики заслонок закернены с обратной стороны — перед откручиванием аккуратно спилите закернение надфилем, иначе сломаете винты в оси.',
  },
  {
    num: 14,
    group: 'III. Дроссельный узел',
    name: 'Теплоизоляционная подушка (проставка)',
    fastHint: 'Carburetor insulator block',
    x: 274,
    y: 368,
    lx: 486,
    ly: 374,
    color: '#0F766E',
    role: 'Защищает карбюратор от перегрева впускным коллектором (предотвращает кипение бензина на горячую).',
    check: 'Трещины, расслоение резины или коробление при перетяжке гаек — самая частая причина плавающего холостого хода на P10.',
    upgrade: 'Проверьте нижний фланец карбюратора металлической линейкой на просвет; лёгкую «лодочку» аккуратно притрите на мелкой наждачке на ровном стекле.',
  },
];

const TEARDOWN_STEPS = [
  {
    phase: 'Этап 1 · Подготовка (15 мин)',
    items: [
      'Сделайте 5–6 чётких фото вакуумных шлангов, разъёмов и всех пружинок/тяг с разных ракурсов.',
      'Снимите «кастрюлю» воздушного фильтра, отсоедините трос газа, фишки электроклапанов, топливопровод и пометьте трубки бирками.',
      'Равномерно ослабьте 4 гайки крепления карбюратора и аккуратно снимите его вместе с проставкой.',
    ],
  },
  {
    phase: 'Этап 2 · Разборка крышки и средней части',
    items: [
      'Снимите возвратную пружину, открутите рычаг ускорительного насоса (тягу 16143) и винты верхней крышки.',
      'Не поддевайте крышку отвёрткой — мягко постучите резиновым/пластиковым молотком и снимите строго вертикально.',
      'Выдвиньте ось поплавка, снимите поплавок и иглу, проверьте сетку под штуцером подачи топлива.',
      'Над чистым лотком аккуратно переверните корпус, чтобы поймать шарик, пружинку и грузик ускорительного насоса (№7).',
    ],
  },
  {
    phase: 'Этап 3 · Мойка и ревизия каналов',
    items: [
      'Выкрутите жиклёры широкой подходящей отвёрткой (разложите в ячейки с подписями 1-я / 2-я камера).',
      'Замачивайте в очистителе карбюратора ТОЛЬКО голый металл! Снимите все резиновые диафрагмы, O-ring, пластик, биметалл и электроклапаны.',
      'Продуйте каждый жиклёр, эмульсионную трубку и канал холостого хода сжатым воздухом. Никогда не используйте проволоку!',
    ],
  },
  {
    phase: 'Этап 4 · Правильная сборка',
    items: [
      'Уложите шарик → пружинку → грузик УН в колодец (не перепутайте!). Проверьте работу клапана мощности (№8).',
      'Поставьте новую прокладку (сухую, без герметика!), новую иглу с седлом и отрегулируйте уровень поплавка.',
      'Тяните винты крышки и гайки подошвы равномерно крест-накрест без перетяга — алюминиевые фланцы легко ведёт.',
      'Перед установкой проверьте рукой плавный ход обеих заслонок и чёткий возврат 2-й камеры.',
    ],
  },
];

const REBUILD_UPGRADES = [
  {
    title: 'Бронзовые втулки оси дросселя',
    body: 'Главный способ вернуть старому Hitachi ровный холостой ход навсегда: изношенный алюминий корпуса разворачивается и в него запрессовываются тонкостенные бронзовые/латунные втулки (размер вала ~8 мм, уточняйте микрометром).',
  },
  {
    title: 'Притирка поведенного фланца на стекле',
    body: 'От перетяга нижнюю плоскость карбюратора часто выгибает «лодочкой». Проложите на толстое стекло наждачную бумагу P600–P800 и несколькими лёгкими круговыми движениями выровняйте плоскость — уйдёт подсос воздуха под подошвой.',
  },
  {
    title: 'Этанолостойкий ремкомплект (Walker / аналог)',
    body: 'Современный бензин быстро разъедает старую резину. Для точного подбора ремкомплекта на P10 1993 г. (GA16DS) ищите по VIN в Nissan FAST раздел 16010 (`16010-65Jxx` / `70Jxx` / `62Cxx` — не путайте с более ранними Datsun DCH/DCZ306) и берите свежие прокладки и мембраны, устойчивые к спиртовым присадкам.',
  },
  {
    title: 'Фильтр-отстойник перед карбюратором',
    body: 'Дополнительный прозрачный фильтр тонкой очистки на шланге перед насосом защищает крошечную сетку №2 и игольчатый клапан №5 от ржавчины из старого бака 1993 года.',
  },
];

export const CarbExplodedView: React.FC = () => {
  const [selectedNum, setSelectedNum] = useState<number>(7);
  const selected = EXPLODED_PARTS.find((p) => p.num === selectedNum) ?? EXPLODED_PARTS[0];

  return (
    <div className="space-y-5">
      {/* Intro banner referencing Nissan FAST */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-xs text-[#1E3A8A]">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <span>
            Интерактивная схема в разборе <strong>Hitachi (GA16DS)</strong> по основным 3 блокам — нажимайте на любой номер (1–14), чтобы узнать назначение, что проверить и что можно улучшить. Для точного подбора заводских прокладок по VIN ищите в каталоге <strong>Nissan FAST → Группа 160 → раздел 16010</strong> (`16010-62Cxx`).
          </span>
        </div>
      </div>

      {/* Interactive Exploded Diagram + Inspector Panel */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#DCE1E8] bg-white p-3 shadow-sm lg:col-span-7">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#14181F]">
              Схема в разборе (нажмите на узел 1–14)
            </span>
            <span className="font-mono text-[11px] text-[#64748B]">
              I → II → III
            </span>
          </div>
          <svg
            viewBox="0 0 560 412"
            className="h-auto w-full select-none rounded-lg border border-[#EEF1F5] bg-[#FAFBFC]"
            role="img"
            aria-label="Интерактивная схема карбюратора Hitachi GA16DS в разборе"
          >
            {/* Group lane dividers */}
            <text x="14" y="22" className="fill-[#64748B] font-mono text-[9.5px] font-bold">
              I. КРЫШКА (AIR HORN)
            </text>
            <line x1="14" y1="150" x2="546" y2="150" stroke="#CBD5E1" strokeDasharray="4 4" />
            <text x="14" y="166" className="fill-[#64748B] font-mono text-[9.5px] font-bold">
              II. СРЕДНИЙ КОРПУС (MAIN BODY)
            </text>
            <line x1="14" y1="294" x2="546" y2="294" stroke="#CBD5E1" strokeDasharray="4 4" />
            <text x="14" y="310" className="fill-[#64748B] font-mono text-[9.5px] font-bold">
              III. ДРОССЕЛЬНЫЙ УЗЕЛ И ПОДУШКА
            </text>

            {/* === GROUP I: Air Horn / Bowl Cover === */}
            <g stroke="#334155" strokeWidth="1.5" fill="#F1F5F9">
              {/* Main upper cover casting */}
              <path d="M 192 60 L 352 60 L 352 108 L 326 118 L 210 118 L 192 102 Z" />
              {/* Air horn oval opening */}
              <ellipse cx="238" cy="70" rx="34" ry="12" fill="#E2E8F0" />
              {/* Choke butterfly plate */}
              <line x1="214" y1="74" x2="262" y2="66" stroke="#2563EB" strokeWidth="2.5" />
              {/* Choke bi-metal housing on left */}
              <circle cx="192" cy="84" r="16" fill="#E2E8F0" />
              <circle cx="192" cy="84" r="9" fill="#CBD5E1" />
              {/* Fuel inlet banjo + screen */}
              <rect x="342" y="72" width="22" height="14" rx="2" fill="#FDE68A" />
              {/* Float hanging below cover */}
              <rect x="228" y="96" width="38" height="22" rx="4" fill="#BAE6FD" stroke="#0284C7" />
              {/* Needle valve & seat */}
              <rect x="306" y="94" width="12" height="18" rx="1.5" fill="#FECACA" stroke="#DC2626" />
              {/* Bowl cover gasket floating below */}
              <path d="M 198 134 L 338 134 L 348 128 L 212 128 Z" fill="#E2E8F0" stroke="#64748B" strokeDasharray="3 2" />
            </g>

            {/* === GROUP II: Main Body === */}
            <g stroke="#334155" strokeWidth="1.5" fill="#F1F5F9">
              {/* Main aluminum body casting */}
              <path d="M 198 178 L 348 178 L 348 258 L 318 272 L 222 272 L 198 254 Z" />
              {/* Venturi barrel hint */}
              <circle cx="242" cy="198" r="16" fill="#E2E8F0" />
              <circle cx="292" cy="198" r="19" fill="#E2E8F0" />
              {/* Accel pump lever & plunger left */}
              <rect x="172" y="186" width="22" height="36" rx="3" fill="#FFEDD5" stroke="#EA580C" />
              {/* Check ball + spring + weight pocket */}
              <circle cx="218" cy="216" r="4" fill="#E11D48" stroke="#9F1239" />
              <line x1="218" y1="221" x2="218" y2="233" stroke="#E11D48" strokeWidth="1.8" strokeDasharray="2 1.5" />
              <rect x="214" y="234" width="8" height="8" rx="1" fill="#FDA4AF" stroke="#9F1239" />
              {/* Power valve bottom-left */}
              <rect x="250" y="234" width="28" height="22" rx="4" fill="#F3E8FF" stroke="#9333EA" />
              {/* Sight glass window front */}
              <rect x="304" y="212" width="24" height="18" rx="3" fill="#E0F2FE" stroke="#0284C7" />
              <line x1="306" y1="221" x2="326" y2="221" stroke="#0284C7" strokeWidth="1.5" />
              {/* Jets markers */}
              <circle cx="288" cy="204" r="5" fill="#A7F3D0" stroke="#059669" />
              {/* Solenoids on right */}
              <rect x="348" y="198" width="28" height="18" rx="3" fill="#FEF9C3" stroke="#CA8A04" />
              {/* Vacuum secondary diaphragm lower-right */}
              <circle cx="374" cy="244" r="18" fill="#EDE9FE" stroke="#7C3AED" />
              <line x1="358" y1="252" x2="338" y2="262" stroke="#7C3AED" strokeWidth="2" />
            </g>

            {/* === GROUP III: Throttle Body & Insulator Block === */}
            <g stroke="#334155" strokeWidth="1.5" fill="#F1F5F9">
              {/* Throttle body casting */}
              <path d="M 206 312 L 336 312 L 336 342 L 206 342 Z" />
              {/* Throttle shaft passing across */}
              <line x1="184" y1="326" x2="352" y2="326" stroke="#1D4ED8" strokeWidth="4" strokeLinecap="round" />
              {/* Two throttle butterfly discs */}
              <ellipse cx="242" cy="326" rx="14" ry="5" fill="#BFDBFE" stroke="#1D4ED8" />
              <ellipse cx="296" cy="326" rx="17" ry="6" fill="#BFDBFE" stroke="#1D4ED8" />
              {/* Idle mixture screw sticking out rear-right */}
              <rect x="336" y="330" width="16" height="6" rx="1" fill="#FDE68A" stroke="#CA8A04" />
              {/* Insulator thermal block / pad underneath */}
              <rect x="200" y="356" width="144" height="22" rx="4" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />
              <circle cx="242" cy="367" r="9" fill="#FAFBFC" stroke="#0F766E" />
              <circle cx="296" cy="367" r="11" fill="#FAFBFC" stroke="#0F766E" />
              {/* Mounting bolt holes */}
              <circle cx="212" cy="367" r="3" fill="#64748B" />
              <circle cx="332" cy="367" r="3" fill="#64748B" />
            </g>

            {/* Vertical alignment axis guides */}
            <line x1="272" y1="118" x2="272" y2="178" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="272" y1="272" x2="272" y2="312" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="272" y1="342" x2="272" y2="356" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />

            {/* Leader lines + clickable numbered callout buttons (1-14) */}
            {EXPLODED_PARTS.map((p) => {
              const isSelected = p.num === selectedNum;
              return (
                <g
                  key={p.num}
                  className="cursor-pointer"
                  onClick={() => setSelectedNum(p.num)}
                >
                  {/* Leader line */}
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={p.lx}
                    y2={p.ly}
                    stroke={isSelected ? p.color : '#94A3B8'}
                    strokeWidth={isSelected ? 2.4 : 1.1}
                    strokeDasharray={isSelected ? undefined : '2 2'}
                  />
                  {/* Anchor dot on part */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? 5.5 : 3.2}
                    fill={isSelected ? p.color : '#FFFFFF'}
                    stroke={p.color}
                    strokeWidth="1.8"
                  />
                  {/* Outer halo if selected */}
                  {isSelected && (
                    <circle
                      cx={p.lx}
                      cy={p.ly}
                      r={18}
                      fill={p.color}
                      fillOpacity={0.2}
                    />
                  )}
                  {/* Numbered badge */}
                  <circle
                    cx={p.lx}
                    cy={p.ly}
                    r={isSelected ? 13 : 11}
                    fill={isSelected ? p.color : '#FFFFFF'}
                    stroke={p.color}
                    strokeWidth={isSelected ? 2.4 : 1.6}
                  />
                  <text
                    x={p.lx}
                    y={p.ly + 4}
                    textAnchor="middle"
                    className={`font-mono text-[11px] font-bold ${
                      isSelected ? 'fill-white' : 'fill-[#14181F]'
                    }`}
                  >
                    {p.num}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact quick-select strip 1-14 */}
          <div className="mt-3 flex flex-wrap gap-1">
            {EXPLODED_PARTS.map((p) => {
              const active = p.num === selectedNum;
              return (
                <button
                  key={p.num}
                  type="button"
                  onClick={() => setSelectedNum(p.num)}
                  className={`h-7 min-w-[28px] rounded px-1.5 font-mono text-xs font-bold transition-colors ${
                    active
                      ? 'text-white'
                      : 'border border-[#DCE1E8] bg-[#F8FAFC] text-[#374151] hover:bg-[#EEF2F6]'
                  }`}
                  style={active ? { backgroundColor: p.color } : undefined}
                  title={p.name}
                >
                  {p.num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Part Details Card */}
        <div className="flex flex-col rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm lg:col-span-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold text-white"
              style={{ backgroundColor: selected.color }}
            >
              {selected.num}
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#64748B]">
              {selected.group}
            </span>
          </div>

          <h3 className="text-base font-bold text-[#14181F]">{selected.name}</h3>
          <div className="mt-0.5 font-mono text-[11px] text-[#2563EB]">{selected.fastHint}</div>

          <div className="mt-4 space-y-3 text-xs leading-relaxed">
            <div className="rounded-lg bg-[#F8FAFC] p-3">
              <div className="mb-1 font-bold text-[#14181F]">Зачем нужен</div>
              <p className="text-[#374151]">{selected.role}</p>
            </div>

            <div className="rounded-lg bg-[#F0FDF4] p-3">
              <div className="mb-1 font-bold text-[#166534]">Что проверить при разборке</div>
              <p className="text-[#14532D]">{selected.check}</p>
            </div>

            <div className="rounded-lg bg-[#EFF6FF] p-3">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" />
                Как сделать лучше
              </div>
              <p className="text-[#1E3A8A]">{selected.upgrade}</p>
            </div>

            {selected.warning && (
              <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FEFCE8] p-3 text-[#713F12]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04]" />
                <span>{selected.warning}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step-by-step teardown & reassembly */}
      <div className="grid gap-4 md:grid-cols-2">
        {TEARDOWN_STEPS.map((st) => (
          <div key={st.phase} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#14181F]">
              <Wrench className="h-4 w-4 text-[#2563EB]" />
              {st.phase}
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-[#374151]">
              {st.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Rebuild Upgrades */}
      <div className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#14181F]">
          <Sparkles className="h-4 w-4 text-[#2563EB]" />
          Что улучшить прямо во время переборки карбюратора
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {REBUILD_UPGRADES.map((u) => (
            <div key={u.title} className="rounded-lg border border-[#E8ECF2] bg-[#F8FAFC] p-3">
              <div className="text-xs font-bold text-[#14181F]">{u.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{u.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
