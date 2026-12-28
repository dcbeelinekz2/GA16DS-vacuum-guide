import { PORT_ANCHORS, type Vec3Tuple } from './engineCoords';

export type SubsystemId =
  | 'boost_eai'
  | 'canister'
  | 'carb_tees'
  | 'egr'
  | 'ignition_brakes';

export type ImportanceLevel = 'critical' | 'important' | 'ecology';

export interface SubsystemMeta {
  id: SubsystemId;
  name: string;
  shortName: string;
  color: string;
  description: string;
}

export interface VacuumHose {
  id: string;
  code: string;
  oemCode: string;
  name: string;
  subsystem: SubsystemId;
  importance: ImportanceLevel;
  importanceLabel: string;
  color: string;
  fromPortId: string;
  toPortId: string;
  fromLabel: string;
  toLabel: string;
  innerDiameterMm: 4 | 6 | 8 | 10;
  lengthCm: number;
  material: string;
  vacuumType: 'Manifold (постоянный)' | 'Ported (при газе)' | 'Вентиляция / пары' | 'Давление / MAP';
  directionNote: string;
  purpose: string;
  symptomIfBroken: string;
  howToCheck: string;
  beginnerTip: string;
  plugForTiming?: boolean;
  userHighlighted?: boolean; // Yellow highlighted line on user's U223A 0003 diagram
  path3D: Vec3Tuple[];
  path2D: string;
  label2D: [number, number];
  clampCount: number;
  teeCount: number;
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
}

export interface SymptomCase {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium';
  suspectHoseIds: { id: string; likelihood: string; note: string }[];
  extraChecks: string[];
}

export interface SpecGroup {
  id: string;
  title: string;
  rows: { label: string; value: string; note?: string }[];
}

export interface GlossaryItem {
  term: string;
  full: string;
  explain: string;
}

export const SUBSYSTEMS: Record<SubsystemId, SubsystemMeta> = {
  boost_eai: {
    id: 'boost_eai',
    name: 'Boost Sensor / 14956V / EAI',
    shortName: 'Boost / 14956V',
    color: '#EAB308', // matches user's yellow highlight
    description: 'Линия к датчику абсолютного давления через клапан 14958Q, соленоид 14956V и EAI Cut/V.',
  },
  canister: {
    id: 'canister',
    name: 'Адсорбер 14950 (все 4 трубки)',
    shortName: 'Адсорбер (4)',
    color: '#7C3AED',
    description: 'Четыре заводских шланга угольного адсорбера: 22310A L=260, 22320N L=400, 22320M/14912M и 22310B L=410.',
  },
  carb_tees: {
    id: 'carb_tees',
    name: 'Тройники 14960 и карбюратор',
    shortName: 'Тройники / Карб',
    color: '#2563EB',
    description: 'Центральная обвязка Hitachi (16010-) через два тройника 14960, хомут 22472J и ветку TO A/C.',
  },
  egr: {
    id: 'egr',
    name: 'Клапан EGR и BPT',
    shortName: 'EGR / BPT',
    color: '#059669',
    description: 'Короткие трубки рециркуляции отработавших газов (L=120, L=130).',
  },
  ignition_brakes: {
    id: 'ignition_brakes',
    name: 'Трамблер, PCV и ВУТ тормозов',
    shortName: 'УОЗ / PCV / ВУТ',
    color: '#DC2626',
    description: 'Базовые жизненно важные линии для зажигания, вентиляции картера и тормозов.',
  },
};

// All 18 hoses from Nissan FAST U223A 0003 + 3 core GA16DS engine hoses = 21 accurate routes
export const VACUUM_HOSES: VacuumHose[] = [
  // === 1. BOOST SENSOR & LEFT BRANCH (YELLOW HIGHLIGHT ON USER DIAGRAM) ===
  {
    id: 'H1',
    code: 'H1',
    oemCode: '22320F',
    name: 'К датчику Boost Sensor (от 14958Q)',
    subsystem: 'boost_eai',
    importance: 'critical',
    importanceLabel: 'Обязательная',
    color: '#F59E0B',
    userHighlighted: true,
    fromPortId: 'damper_out',
    toPortId: 'boost_sensor_in',
    fromLabel: 'Демпфер / клапан 14958Q (выход)',
    toLabel: 'Boost Sensor / MAP (на крыле/щите)',
    innerDiameterMm: 4,
    lengthCm: 14,
    material: 'Силикон / МБС резина',
    vacuumType: 'Давление / MAP',
    directionNote: 'Передаёт сглаженное разрежение коллектора на датчик нагрузки',
    purpose:
      'Выделенный жёлтым на U223A 0003 участок после бочонка 14958Q («Уравнительный резервуар» на схеме ECCS). Даёт блоку E.C.C. сигнал о разрежении во впускном коллекторе.',
    symptomIfBroken:
      'Провалы при разгоне, богатая смесь, высокий расход, неустойчивый холостой ход.',
    howToCheck:
      'Снимите и осмотрите оба конца у штуцера датчика. Не должно быть трещин и конденсата/масла внутри трубки.',
    beginnerTip:
      'Обязательно сохраните пластиковый бочонок 14958Q в разрыве между 22310A (L=600) и 22320F!',
    path3D: [
      PORT_ANCHORS.damper_out.position,
      [1.80, 1.32, -0.73],
      PORT_ANCHORS.boost_sensor_in.position,
    ],
    path2D: 'M 145 256 L 96 226',
    label2D: [115, 224],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [2.85, 2.15, -1.75],
    cameraTarget: [1.72, 1.28, -0.74],
  },
  {
    id: 'H2',
    code: 'H2',
    oemCode: '22310A (L=600)',
    name: 'Длинная магистраль к клапану 14958Q',
    subsystem: 'boost_eai',
    importance: 'critical',
    importanceLabel: 'Обязательная',
    color: '#EAB308',
    userHighlighted: true,
    fromPortId: 'sol_14956_side',
    toPortId: 'damper_in',
    fromLabel: 'Узел 14956V (на U223A) / тройник впуска (на GIW и ECCS)',
    toLabel: 'Клапан задержки / демпфер 14958Q (вход)',
    innerDiameterMm: 4,
    lengthCm: 60,
    material: 'Силикон (термостойкий)',
    vacuumType: 'Давление / MAP',
    directionNote: 'Идёт от зоны 14956V через клипсу 14962P к бочонку 14958Q',
    purpose:
      'Главная жёлтая выделенная линия на U223A 0003 (ровно L=600 мм). Важная сверка по трём схемам: на печатной U223A 0003 нижний конец трубки нарисован прямо на верхнем левом штуцере соленоида 14956V, тогда как на GIW и ECCS+EGR датчик разрежения питается постоянным вакуумом впускного коллектора (рядом с соленоидом). Клапан задержки 14958Q (Vacuum Delay Valve / «Уравнительный резервуар») сглаживает пульсации.',
    symptomIfBroken:
      'ЭБУ не видит реальное разрежение во впуске — перелив топлива, тупой разгон и плавающие обороты.',
    howToCheck:
      'Пережмите трубку на ХХ — мотор должен отреагировать. Проверьте участок в месте зажима в двойной клипсе 14962P и сверьте на своей машине 1993 г., на штуцер 14956V или напрямую в коллектор заведён нижний конец.',
    beginnerTip:
      'Заводской размер по каталогу Nissan: ровно L=600 мм, внутренний диаметр 4 мм (оригинал ~3.5 мм).',
    path3D: [
      PORT_ANCHORS.sol_14956_side.position,
      [1.16, 1.24, -0.96],
      [1.28, 1.27, -0.90],
      [1.42, 1.28, -0.84],
      PORT_ANCHORS.damper_in.position,
    ],
    path2D: 'M 255 316 C 228 278, 194 278, 165 264',
    label2D: [215, 294],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [2.35, 2.25, -2.05],
    cameraTarget: [1.3, 1.24, -0.86],
  },
  {
    id: 'H3',
    code: 'H3',
    oemCode: 'TO EAI CUT/V',
    name: 'Стрелка направления «TO EAI CUT/V» (продолжение H4)',
    subsystem: 'boost_eai',
    importance: 'ecology',
    importanceLabel: 'Продолжение H4',
    color: '#CA8A04',
    fromPortId: 'man_eai_src',
    toPortId: 'eai_cut_port',
    fromLabel: 'Левый конец трубки H4 (22310B L=560)',
    toLabel: 'Клапан EAI Cut/V (вторичный воздух)',
    innerDiameterMm: 4,
    lengthCm: 48,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'На U223A 0003 — это пунктирная стрелка продолжения H4, а НЕ отдельный второй шланг!',
    purpose:
      'Важное уточнение после проверки каталожной схемы U223A 0003: «TO EAI CUT/V» — это НЕ дополнительная отдельная трубка, а пунктирная стрелка-указатель от левого конца шланга H4 (22310B L=560). Она показывает, что линия от верхнего отвода левого тройника 14960 уходит к клапану подачи вторичного воздуха (A.I.V. / EAI Cut/V).',
    symptomIfBroken:
      'Подсос воздуха во впуск, хлопки в глушителе при сбросе газа, нестабильный ХХ.',
    howToCheck:
      'Не ищите под капотом «лишний» второй шланг — проследите единую магистраль 22310B (L=560) от левого тройника 14960 вперёд к клапану A.I.V. / EAI Cut/V.',
    beginnerTip:
      'Из-за близости к выпуску обычный резиновый шланг здесь быстро дубеет — ставьте силикон.',
    path3D: [
      PORT_ANCHORS.man_eai_src.position,
      [1.18, 1.18, -0.58],
      [1.56, 1.16, -0.10],
      [1.82, 1.12, 0.25],
      PORT_ANCHORS.eai_cut_port.position,
    ],
    path2D: 'M 250 220 C 185 182, 130 148, 92 108',
    label2D: [152, 152],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [2.65, 2.35, 1.15],
    cameraTarget: [1.42, 1.14, -0.15],
  },
  {
    id: 'H4',
    code: 'H4',
    oemCode: '22310B (L=560)',
    name: 'Верхняя линия к левому тройнику 14960',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#3B82F6',
    fromPortId: 'vc_front_vac_tap',
    toPortId: 'tee_l_top',
    fromLabel: 'Левый тройник 14960 (верхний штуцер)',
    toLabel: 'Через пунктирную стрелку H3 → клапан EAI Cut/V (A.I.V.)',
    innerDiameterMm: 4,
    lengthCm: 56,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Огибает верх крышки ГБЦ от тройника 14960 влево к EAI Cut/V',
    purpose:
      'Заводской шланг 22310B (L=560 мм). Выходит из верхнего отвода левого тройника 14960 и продолжается пунктирной стрелкой «TO EAI CUT/V» (обозначена как H3) к клапану вторичного воздуха.',
    symptomIfBroken:
      'Нестабильные обороты, не работает контур клапана 14956V и подача вторичного воздуха.',
    howToCheck:
      'Осмотрите верхнюю дугу под клипсой 14961MB — в местах перегиба чаще всего появляются микротрещины.',
    beginnerTip:
      'Точная заводская длина на схеме U223A 0003: L=560 мм. Стрелка H3 — это продолжение этой же трубки.',
    path3D: [
      PORT_ANCHORS.vc_front_vac_tap.position,
      [1.08, 1.48, -0.44],
      [1.06, 1.50, -0.68],
      PORT_ANCHORS.tee_l_top.position,
    ],
    path2D: 'M 272 178 C 288 212, 294 252, 298 286',
    label2D: [272, 210],
    clampCount: 2,
    teeCount: 1,
    cameraPos: [2.15, 2.35, -1.65],
    cameraTarget: [1.02, 1.38, -0.62],
  },
  {
    id: 'H5',
    code: 'H5',
    oemCode: '22310B (L=40)',
    name: 'Перемычка: тройник 14960 → клапан 14956V',
    subsystem: 'boost_eai',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#FACC15',
    fromPortId: 'tee_l_bot',
    toPortId: 'sol_14956_top',
    fromLabel: 'Левый тройник 14960 (нижний штуцер)',
    toLabel: 'Электроклапан 14956V (верхний штуцер)',
    innerDiameterMm: 4,
    lengthCm: 4,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Короткий вертикальный соединитель длиной 4 см',
    purpose:
      'Крошечная перемычка 22310B (L=40 мм), которая сажает левый тройник 14960 прямо на верхний штуцер соленоида 14956V.',
    symptomIfBroken:
      'Из-за короткой длины рвётся по краю штуцера — даёт скрытый подсос воздуха прямо под тройником.',
    howToCheck:
      'Аккуратно покачайте тройник пальцем на работающем моторе: если обороты меняются, меняйте эту перемычку.',
    beginnerTip:
      'Длина всего 40 мм! Всегда проверяйте её первой при подсосе в левой части карбюратора.',
    path3D: [
      PORT_ANCHORS.tee_l_bot.position,
      [0.98, 1.26, -0.90],
      PORT_ANCHORS.sol_14956_top.position,
    ],
    path2D: 'M 298 302 L 298 334',
    label2D: [324, 322],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [1.85, 1.95, -1.95],
    cameraTarget: [0.98, 1.26, -0.90],
  },
  {
    id: 'H6',
    code: 'H6',
    oemCode: '22310B (L=120)',
    name: 'Тройник 14960 → карбюратор (левая ветка)',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#2563EB',
    fromPortId: 'tee_l_right',
    toPortId: 'carb_egr_port',
    fromLabel: 'Левый тройник 14960 (правый горизонтальный штуцер)',
    toLabel: 'Металлическая трубка вакуумной гребёнки (район EGR/BPT)',
    innerDiameterMm: 4,
    lengthCm: 12,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Идёт от правого отвода тройника 14960 мимо клипсы 14961M к стальной трубке',
    purpose:
      'Верхняя из двух трубок 22310B (L=120 мм) на U223A 0003: соединяет правый отвод левого тройника 14960 с задней стальной вакуумной магистралью.',
    symptomIfBroken:
      'Провал на малом газу, плавающие обороты ХХ из-за подсоса в магистраль.',
    howToCheck:
      'Осмотрите сгиб у клипсы 14961M и плотность посадки на обоих носиках.',
    beginnerTip:
      'На схеме U223A 0003 подписано дважды 22310B (L=120) — верхняя идёт от правого порта тройника 14960, нижняя (H7) проходит под тройником к отводу EGR/BPT.',
    path3D: [
      PORT_ANCHORS.tee_l_right.position,
      [0.64, 1.33, -0.88],
      PORT_ANCHORS.carb_egr_port.position,
    ],
    path2D: 'M 308 294 C 350 288, 378 270, 412 252',
    label2D: [358, 260],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [1.15, 2.15, -2.05],
    cameraTarget: [0.58, 1.31, -0.85],
  },
  // === 2. EGR & BPT CLUSTER ===
  {
    id: 'H7',
    code: 'H7',
    oemCode: '22310B (L=120)',
    name: 'Нижняя ветка EGR/BPT (22310B L=120)',
    subsystem: 'egr',
    importance: 'ecology',
    importanceLabel: 'Экология',
    color: '#10B981',
    fromPortId: 'carb_left_mid',
    toPortId: 'egr_bpt_in',
    fromLabel: 'Район соленоида 14956V (проходит ПОД тройником 14960)',
    toLabel: 'Верхний отвод металлической трубки EGR / BPT',
    innerDiameterMm: 4,
    lengthCm: 12,
    material: 'Силикон (термостойкий)',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Проходит снизу под левым тройником 14960 к трубке модулятора BPT',
    purpose:
      'Нижняя из двух трубок 22310B (L=120 мм) на U223A 0003: проходит под левым тройником 14960 и связывает зону клапана 14956V со стальной трубкой, идущей к BPT и EGR.',
    symptomIfBroken:
      'Подсос воздуха и неправильный момент открытия клапана EGR.',
    howToCheck:
      'Проверьте плотность на штуцерах и целостность мембраны BPT.',
    beginnerTip:
      'Не путайте с трубкой H8 (L=130), которая соединяет выход BPT прямо с верхним «грибком» клапана EGR.',
    path3D: [
      PORT_ANCHORS.carb_left_mid.position,
      [0.54, 1.24, -0.86],
      PORT_ANCHORS.egr_bpt_in.position,
    ],
    path2D: 'M 412 276 C 378 292, 355 312, 326 322',
    label2D: [375, 314],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [1.15, 2.0, -2.05],
    cameraTarget: [0.52, 1.24, -0.84],
  },
  {
    id: 'H8',
    code: 'H8',
    oemCode: '22310B (L=130)',
    name: 'Клапан BPT → грибок EGR',
    subsystem: 'egr',
    importance: 'ecology',
    importanceLabel: 'Экология',
    color: '#059669',
    fromPortId: 'egr_bpt_in',
    toPortId: 'egr_top',
    fromLabel: 'Клапан BPT (выход)',
    toLabel: 'Клапан EGR · Верхний штуцер грибка',
    innerDiameterMm: 4,
    lengthCm: 13,
    material: 'Силикон (термостойкий)',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Открывает шток EGR под нагрузкой',
    purpose:
      'Короткий изогнутый шланг 22310B (L=130 мм), подающий вакуум непосредственно на мембрану грибка EGR.',
    symptomIfBroken:
      'EGR не открывается (возможна лёгкая детонация внатяг) или уходит вакуум из BPT.',
    howToCheck:
      'На прогретом ХХ снимите этот шланг и потяните вакуум в грибок EGR: мотор должен сразу затроить или заглохнуть — значит клапан EGR исправен.',
    beginnerTip:
      'Если носик EGR отломан, убедитесь что шланг надёжно заглушен, чтобы не сосал воздух.',
    path3D: [
      PORT_ANCHORS.egr_bpt_in.position,
      [0.80, 1.22, -1.04],
      [0.74, 1.32, -1.08],
      PORT_ANCHORS.egr_top.position,
    ],
    path2D: 'M 326 336 C 308 378, 326 408, 355 404',
    label2D: [312, 396],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [1.45, 2.0, -2.25],
    cameraTarget: [0.72, 1.22, -1.02],
  },
  // === 3. CARBURETOR INTERNAL & RIGHT TEES ===
  {
    id: 'H9',
    code: 'H9',
    oemCode: '22310B (L=180)',
    name: 'Металлическая трубка → левый штуцер карбюратора (L=180)',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#60A5FA',
    fromPortId: 'carb_front_choke',
    toPortId: 'carb_tvv_port',
    fromLabel: 'Конец стальной трубки (рядом с EGR / BPT)',
    toLabel: 'Передний левый штуцер карбюратора Hitachi',
    innerDiameterMm: 4,
    lengthCm: 18,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Короткий S-образный шланг слева от корпуса карбюратора',
    purpose:
      'На U223A 0003 это НЕ внутренний обвод под крышкой, а короткий S-образный шланг 22310B (L=180 мм) между концом стальной трубки (возле EGR/BPT) и передним левым штуцером карбюратора.',
    symptomIfBroken:
      'Трудный холодный пуск, плавающие обороты ХХ из-за подсоса на входе карбюратора.',
    howToCheck:
      'Снимите «кастрюлю» фильтра и проверьте, не пережата ли эта S-образная петля и не слетела ли с носика.',
    beginnerTip:
      'На схеме U223A 0003 длина: ровно L=180 мм. Хомут 22472J находится с ДРУГОЙ (правой) стороны карбюратора!',
    path3D: [
      PORT_ANCHORS.carb_front_choke.position,
      [-0.12, 1.48, -0.98],
      PORT_ANCHORS.carb_tvv_port.position,
    ],
    path2D: 'M 442 292 C 470 318, 505 316, 522 296',
    label2D: [484, 326],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-0.25, 2.35, -2.15],
    cameraTarget: [-0.14, 1.38, -0.92],
  },
  {
    id: 'H10',
    code: 'H10',
    oemCode: '22310B (L=370)',
    name: 'Правый обвод карбюратора (22310B L=370)',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#1D4ED8',
    fromPortId: 'carb_rear_low',
    toPortId: 'man_lower_front',
    fromLabel: 'Верхний правый штуцер карбюратора (возле 22310A L=40)',
    toLabel: 'Нижний правый штуцер карбюратора / демпфера',
    innerDiameterMm: 4,
    lengthCm: 37,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Изогнутой петлёй огибает ПРАВУЮ сторону корпуса карбюратора (мимо хомутов 14911E)',
    purpose:
      'После сверки с 4× увеличением U223A 0003: линия 22310B (L=370 мм) проходит НЕ под стальными трубками слева, а большой петлёй огибает правый бок карбюратора (сразу за 22310A L=40 к нижнему правому штуцеру).',
    symptomIfBroken:
      'Глохнет при резком сбросе газа перед светофором, рывки при переключении передач.',
    howToCheck:
      'Осмотрите петлю справа от карбюратора — от жара и вибрации она часто трескается в месте изгиба за хомутом 22472J.',
    beginnerTip:
      'Точная длина по каталогу: L=370 мм.',
    path3D: [
      PORT_ANCHORS.carb_rear_low.position,
      [-0.08, 1.12, -1.10],
      [-0.24, 1.09, -1.08],
      PORT_ANCHORS.man_lower_front.position,
    ],
    path2D: 'M 426 308 C 435 378, 505 388, 548 352',
    label2D: [478, 386],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-0.35, 1.95, -2.45],
    cameraTarget: [-0.15, 1.14, -1.04],
  },
  {
    id: 'H11',
    code: 'H11',
    oemCode: '22310B (L=240)',
    name: 'Внутренняя дуга за тройником 14960 (L=240)',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#0284C7',
    fromPortId: 'carb_top_arc',
    toPortId: 'man_right_tee_src',
    fromLabel: 'Карбюратор / стальная трубка (левее правого тройника)',
    toLabel: 'Штуцер позади правого тройника 14960',
    innerDiameterMm: 4,
    lengthCm: 24,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'На печати U223A 0003 выноска L=240 указывает именно на ВНУТРЕННЮЮ дугу',
    purpose:
      'Заводская линия 22310B (L=240 мм). На оригинальной схеме U223A 0003 выноска указывает на внутреннюю (более короткую на бумаге) дугу; в реальном отсеке шланги разведены иначе, поэтому при замене всегда примеряйте длину по месту.',
    symptomIfBroken:
      'Потеря вакуума на правой распределительной группе (A/C и адсорбер).',
    howToCheck:
      'Хорошо видна сверху после снятия «кастрюли» фильтра — проверьте на трещины и заломы.',
    beginnerTip:
      'На печатной U223A 0003 две дуги (H11 L=240 и H13 L=90) разнесены для читаемости — не перепутайте их по длине при резке!',
    path3D: [
      PORT_ANCHORS.carb_top_arc.position,
      [-0.36, 1.54, -0.88],
      [-0.54, 1.44, -0.94],
      PORT_ANCHORS.man_right_tee_src.position,
    ],
    path2D: 'M 468 232 C 512 198, 560 202, 578 264',
    label2D: [524, 196],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-0.85, 2.55, -2.15],
    cameraTarget: [-0.38, 1.38, -0.9],
  },
  {
    id: 'H12',
    code: 'H12',
    oemCode: '22310A (L=40)',
    name: 'Короткий ввод в правый тройник 14960',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#2563EB',
    fromPortId: 'carb_tvv_port',
    toPortId: 'tee_r_left',
    fromLabel: 'Правая сторона карбюратора (под хомутом-кронштейном 22472J)',
    toLabel: 'Правый тройник 14960 (левый горизонтальный отвод)',
    innerDiameterMm: 4,
    lengthCm: 4,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Короткий соединитель 4 см под хомутом 22472J к тройнику 14960',
    purpose:
      'Связывает правый штуцер карбюратора с общим правым тройником 14960. Деталь 22472J по каталогу Nissan — крепёжный хомут/кронштейн (Clamp), удерживающий этот участок.',
    symptomIfBroken:
      'Трескается на штуцере и даёт подсос воздуха прямо в систему A/C и адсорбера.',
    howToCheck:
      'Слегка потяните — если резина задубела как пластик, замените на 4 см нового силикона и проверьте, не пережат ли шланг хомутом 22472J.',
    beginnerTip:
      'Обратите внимание: код 22310A (L=40) — ровно 40 мм.',
    path3D: [
      PORT_ANCHORS.carb_tvv_port.position,
      [-0.52, 1.31, -0.98],
      PORT_ANCHORS.tee_r_left.position,
    ],
    path2D: 'M 548 286 L 592 286',
    label2D: [572, 272],
    clampCount: 2,
    teeCount: 1,
    cameraPos: [-1.15, 2.15, -2.25],
    cameraTarget: [-0.54, 1.31, -0.98],
  },
  {
    id: 'H13',
    code: 'H13',
    oemCode: '22310B (L=90)',
    name: 'Внешняя дуга → верх правого тройника 14960 (L=90)',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#0EA5E9',
    fromPortId: 'man_right_tee_src',
    toPortId: 'tee_r_bot',
    fromLabel: 'Металлическая трубка (верхняя пара над карбюратором)',
    toLabel: 'Правый тройник 14960 (верхний вертикальный отвод)',
    innerDiameterMm: 4,
    lengthCm: 9,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'На печати U223A 0003 выноска L=90 указывает на ВНЕШНЮЮ дугу в верх тройника 14960',
    purpose:
      'Отрезок 22310B (L=90 мм), входящий в верхний вертикальный штуцер правого тройника 14960. На изометрической схеме Nissan выноска L=90 идёт на внешнюю дугу, а L=240 — на внутреннюю (примеряйте фактическую длину на машине).',
    symptomIfBroken:
      'Плавающий холостой ход, не работает повышение оборотов от A/C.',
    howToCheck:
      'Пережмите пальцами на ХХ — при трещине звук шипения сразу пропадёт.',
    beginnerTip:
      'Отрежьте 9 см с запасом по 0.5 см на посадку, если штуцер рядом с тройником.',
    path3D: [
      PORT_ANCHORS.man_right_tee_src.position,
      [-0.64, 1.22, -1.00],
      PORT_ANCHORS.tee_r_bot.position,
    ],
    path2D: 'M 588 268 C 594 276, 600 284, 606 292',
    label2D: [614, 250],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-1.35, 2.15, -2.25],
    cameraTarget: [-0.64, 1.24, -1.00],
  },
  {
    id: 'H14',
    code: 'H14',
    oemCode: 'TO A/C',
    name: 'Отвод к клапану кондиционера / FICD',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная',
    color: '#38BDF8',
    fromPortId: 'tee_r_ac',
    toPortId: 'ac_ficd_port',
    fromLabel: 'Правый тройник 14960 (отвод TO A/C)',
    toLabel: 'Электроклапан FICD / A/C на моторном щите',
    innerDiameterMm: 4,
    lengthCm: 36,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Уходит к моторному щиту (стрелка «TO A/C» на схеме)',
    purpose:
      'При включении кондиционера клапан открывается и поднимает обороты холостого хода, чтобы двигатель не заглох от нагрузки компрессора.',
    symptomIfBroken:
      'При включении A/C (или на комплектации без A/C — при слетевшей заглушке) падают или скачут обороты.',
    howToCheck:
      'Если у вас версия БЕЗ кондиционера — проверьте, чтобы этот штуцер на тройнике 14960 был плотно заглушён!',
    beginnerTip:
      'На некоторых P10 1.6 SLX без кондиционера этот отвод закрыт штатным резиновым колпачком.',
    path3D: [
      PORT_ANCHORS.tee_r_ac.position,
      [-0.88, 1.38, -1.28],
      PORT_ANCHORS.ac_ficd_port.position,
    ],
    path2D: 'M 616 300 C 646 320, 682 332, 718 332',
    label2D: [676, 338],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-1.65, 2.25, -2.55],
    cameraTarget: [-0.92, 1.36, -1.26],
  },
  // === 4. CHARCOAL CANISTER 14950 — ALL 4 FACTORY HOSES ===
  {
    id: 'H15',
    code: 'H15',
    oemCode: '22310A (L=260)',
    name: '[Адсорбер 1/4] Управление верхним грибком',
    subsystem: 'canister',
    importance: 'ecology',
    importanceLabel: 'Адсорбер (1 из 4)',
    color: '#7C3AED',
    fromPortId: 'tee_r_can',
    toPortId: 'can_p1_top',
    fromLabel: 'Правый тройник 14960 (правый отвод, БЕЗ хомутов)',
    toLabel: 'Адсорбер 14950 · Левый грибок, верхний штуцер (БЕЗ хомутов)',
    innerDiameterMm: 4,
    lengthCm: 26,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Самая верхняя тонкая линия над стрелкой TO A/C (хомуты 14911E НЕ ставятся)',
    purpose:
      'Первая (самая верхняя) трубка адсорбера 14950 на схеме U223A 0003. Заводская длина ровно 260 мм (26 см). Управляет продувкой накопленных паров бензина.',
    symptomIfBroken:
      'Продувка адсорбера не работает — переполнение угля парами, запах бензина у правого крыла и подсос на тройнике.',
    howToCheck:
      'Снимите шланг у грибка адсорбера на горячем моторе и плавно газаните — должно появиться разрежение.',
    beginnerTip:
      'ВНИМАНИЕ: это самая тонкая верхняя трубка из 4-х на адсорбере 14950 (Ø4 мм, без пружинных хомутов).',
    path3D: [
      PORT_ANCHORS.tee_r_can.position,
      [-1.06, 1.36, -1.04],
      [-1.46, 1.36, -1.03],
      PORT_ANCHORS.can_p1_top.position,
    ],
    path2D: 'M 622 286 C 710 264, 770 250, 822 250',
    label2D: [728, 244],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-2.45, 2.35, -2.35],
    cameraTarget: [-1.32, 1.34, -1.02],
  },
  {
    id: 'H16',
    code: 'H16',
    oemCode: '22320N (L=400)',
    name: '[Адсорбер 2/4] Продувка паров к карбюратору',
    subsystem: 'canister',
    importance: 'ecology',
    importanceLabel: 'Адсорбер (2 из 4)',
    color: '#8B5CF6',
    fromPortId: 'can_p2_mid',
    toPortId: 'carb_tvv_port',
    fromLabel: 'Адсорбер 14950 · Левый грибок, нижний штуцер (хомут 14911E)',
    toLabel: 'Карбюратор · Нижний правый штуцер продувки (хомут 14911E)',
    innerDiameterMm: 6,
    lengthCm: 40,
    material: 'Топливостойкий (МБС)',
    vacuumType: 'Вентиляция / пары',
    directionNote: 'Отправляет пары бензина из угля во впуск карбюратора (пересекает H17 сверху)',
    purpose:
      'Вторая трубка адсорбера 14950 (код 22320N, длина L=400 мм, Ø6 мм МБС). Фиксируется пружинными хомутами 14911E на ОБОИХ концах (на нижнем штуцере левого грибка адсорбера и на нижнем правом штуцере карбюратора).',
    symptomIfBroken:
      'Запах бензина под капотом, бедная смесь при открытии продувки.',
    howToCheck:
      'Берите только маслобензостойкий (МБС) шланг Ø 6 мм — дешёвый силикон от паров топлива разбухает.',
    beginnerTip:
      'Ориентир по хомутам 14911E: на U223A 0003 они стоят ровно на 4-х точках — обоих концах H16 (22320N) и обоих концах H17 (14912M).',
    path3D: [
      PORT_ANCHORS.can_p2_mid.position,
      [-1.42, 1.24, -0.94],
      [-0.92, 1.26, -0.93],
      PORT_ANCHORS.carb_tvv_port.position,
    ],
    path2D: 'M 822 276 C 740 288, 650 288, 552 292',
    label2D: [740, 276],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-2.25, 2.25, -2.35],
    cameraTarget: [-1.18, 1.25, -0.93],
  },
  {
    id: 'H17',
    code: 'H17',
    oemCode: '22320M / 14912M',
    name: '[Адсорбер 3/4] Вентиляция поплавковой камеры',
    subsystem: 'canister',
    importance: 'ecology',
    importanceLabel: 'Адсорбер (3 из 4)',
    color: '#A855F7',
    fromPortId: 'can_p3_vent',
    toPortId: 'carb_vent_port',
    fromLabel: 'Адсорбер 14950 · Правый грибок, верхний штуцер (хомут 14911E)',
    toLabel: 'Карбюратор · Средний правый отвод поплавковой камеры (хомут 14911E)',
    innerDiameterMm: 6,
    lengthCm: 42,
    material: 'Топливостойкий (МБС)',
    vacuumType: 'Вентиляция / пары',
    directionNote: 'На заглушенном моторе пары из поплавковой камеры уходят в уголь (проходит ПОД H16)',
    purpose:
      'Третья трубка адсорбера 14950. На схеме указаны оба кода по году выпуска: 22320M (06.90–09.90) и 14912M (с 09.90 — именно этот код для Nissan Primera P10 1993 г.!). Пружинные хомуты 14911E стоят на ОБОИХ концах.',
    symptomIfBroken:
      'Сильный запах бензина после остановки горячей машины, сложный горячий запуск из-за перегрева/кипения паров.',
    howToCheck:
      'Проверьте по всей длине в районе держателей 14910E и клипсы 14961M.',
    beginnerTip:
      'На машинах 1993 года точный каталожный код — 14912M, диаметр 6 мм (МБС).',
    path3D: [
      PORT_ANCHORS.can_p3_vent.position,
      [-1.48, 1.32, -0.82],
      [-0.88, 1.36, -0.86],
      PORT_ANCHORS.carb_vent_port.position,
    ],
    path2D: 'M 838 302 C 745 344, 620 356, 488 306',
    label2D: [748, 344],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-2.25, 2.3, -2.25],
    cameraTarget: [-1.14, 1.32, -0.86],
  },
  {
    id: 'H18',
    code: 'H18',
    oemCode: '22310B (L=410)',
    name: '[Адсорбер 4/4] Вакуумный сигнал переключаемого клапана',
    subsystem: 'canister',
    importance: 'ecology',
    importanceLabel: 'Адсорбер (4 из 4)',
    color: '#6D28D9',
    fromPortId: 'can_p4_sig',
    toPortId: 'man_right_purge',
    fromLabel: 'Адсорбер 14950 · Правый грибок, нижний штуцер (БЕЗ хомутов)',
    toLabel: 'Впускной коллектор · Нижний штуцер постоянного вакуума (БЕЗ хомутов)',
    innerDiameterMm: 4,
    lengthCm: 41,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Самая нижняя тонкая линия Ø4 мм (на заведённом закрывает вентиляцию поплавковой камеры)',
    purpose:
      'Четвёртая трубка адсорбера 14950 (код 22310B, длина L=410 мм, Ø4 мм, БЕЗ пружинных хомутов). Закреплена нижними скобами 14910E и клипсой 14961M.',
    symptomIfBroken:
      'Постоянный подсос воздуха прямо во впускной коллектор! Плавают обороты ХХ, неровная работа на прогретом моторе.',
    howToCheck:
      'Пережмите пальцами у самого коллектора на холостом ходу — если обороты выровнялись, шланг или мембрана клапана травят воздух.',
    beginnerTip:
      'Именно эту 4-ю трубку (нижнюю, без хомутов!) чаще всего забывают надеть или путают при сборке после ремонта карбюратора.',
    path3D: [
      PORT_ANCHORS.can_p4_sig.position,
      [-1.46, 1.12, -0.82],
      [-0.98, 1.07, -0.96],
      PORT_ANCHORS.man_right_purge.position,
    ],
    path2D: 'M 838 326 C 760 398, 635 416, 534 368',
    label2D: [740, 396],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-2.25, 2.15, -2.35],
    cameraTarget: [-1.18, 1.12, -0.92],
  },
  // === 5. CORE GA16DS HOSES (DISTRIBUTOR, PCV, BRAKE BOOSTER) ===
  {
    id: 'T_DIST',
    code: 'УОЗ',
    oemCode: 'Трамблер',
    name: 'Вакуумный корректор трамблера',
    subsystem: 'ignition_brakes',
    importance: 'critical',
    importanceLabel: 'Обязательная',
    color: '#D97706',
    fromPortId: 'carb_dist_port',
    toPortId: 'dist_vac',
    fromLabel: 'Карбюратор · Порт A',
    toLabel: 'Трамблер · Вакуумный корректор («таблетка»)',
    innerDiameterMm: 4,
    lengthCm: 48,
    material: 'Силикон / МБС резина',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Добавляет опережение зажигания при открытии газа',
    purpose:
      'Улучшает тягу на средних оборотах и снижает расход. Важно по схеме ECCS+EGR: на европейских GA16DS с катализатором внутри трамблёра стоит оптический датчик угла коленвала (УОЗ двигает ЭБУ), а вакуумная «таблетка» встречается на безкатализаторных/ранних версиях.',
    symptomIfBroken:
      'Вялый разгон, повышенный расход бензина (на версиях с вакуумным корректором).',
    howToCheck:
      'Если на трамблёре есть вакуумная «таблетка» — потяните воздух через чистую трубочку: мембрана не должна продуваться бесконечно.',
    beginnerTip:
      'При настройке зажигания стробоскопом (если корректор есть) снимите трубку и заглушите болтиком.',
    plugForTiming: true,
    path3D: [
      PORT_ANCHORS.carb_dist_port.position,
      [0.52, 1.24, -0.44],
      [0.98, 1.28, -0.22],
      [1.24, 1.24, 0.08],
      PORT_ANCHORS.dist_vac.position,
    ],
    path2D: 'M 412 224 C 310 170, 215 162, 162 152',
    label2D: [272, 152],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [2.35, 2.25, 1.15],
    cameraTarget: [0.85, 1.24, -0.15],
  },
  {
    id: 'T_PCV',
    code: 'PCV',
    oemCode: 'Вент. картера',
    name: 'Клапан вентиляции картера (PCV)',
    subsystem: 'ignition_brakes',
    importance: 'critical',
    importanceLabel: 'Обязательная',
    color: '#06B6D4',
    fromPortId: 'vc_pcv',
    toPortId: 'man_pcv',
    fromLabel: 'Клапанная крышка · Клапан PCV',
    toLabel: 'Впускной коллектор · Штуцер 8 мм',
    innerDiameterMm: 8,
    lengthCm: 34,
    material: 'Маслостойкий (МБС)',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Отводит картерные газы во впускной коллектор',
    purpose:
      'Снимает избыточное давление в картере и сжигает газы в цилиндрах. Обязательный контур для здоровья сальников и прокладок.',
    symptomIfBroken:
      'Сильно плавают обороты, потеет масло из-под крышки и сальников.',
    howToCheck:
      'Снятый клапан PCV должен легко греметь при встряхивании и дуться строго в одну сторону.',
    beginnerTip:
      'Нужен именно маслостойкий (МБС) шланг Ø 8 мм.',
    path3D: [
      PORT_ANCHORS.vc_pcv.position,
      [0.22, 1.44, -0.62],
      [0.22, 1.20, -0.92],
      PORT_ANCHORS.man_pcv.position,
    ],
    path2D: 'M 412 162 C 392 204, 386 296, 412 346',
    label2D: [378, 224],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [0.95, 2.25, -2.15],
    cameraTarget: [0.22, 1.24, -0.68],
  },
  {
    id: 'T_WUT',
    code: 'ВУТ',
    oemCode: 'Тормоза',
    name: 'Вакуумный усилитель тормозов (ВУТ)',
    subsystem: 'ignition_brakes',
    importance: 'critical',
    importanceLabel: 'Безопасность',
    color: '#DC2626',
    fromPortId: 'man_booster',
    toPortId: 'booster_check',
    fromLabel: 'Впускной коллектор · Большой штуцер',
    toLabel: 'ВУТ на моторном щите (через обр. клапан)',
    innerDiameterMm: 10,
    lengthCm: 58,
    material: 'Армированный вакуумный шланг',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Обратный клапан пропускает воздух только к коллектору',
    purpose:
      'Обеспечивает лёгкое нажатие педали тормоза. Самая толстая и критически важная вакуумная линия под капотом.',
    symptomIfBroken:
      'Тяжёлая («каменная») педаль тормоза, шипение, рост оборотов при торможении.',
    howToCheck:
      'На заглушенном авто накачайте тормоз до твёрдости, удерживайте и заведите — педаль должна плавно уйти вниз.',
    beginnerTip:
      'Запрещено ставить тонкий силикон — только толстостенный армированный шланг Ø 10 мм!',
    path3D: [
      PORT_ANCHORS.man_booster.position,
      [0.64, 1.14, -1.28],
      [0.98, 1.30, -1.42],
      PORT_ANCHORS.booster_check.position,
    ],
    path2D: 'M 432 390 C 370 434, 290 456, 208 462',
    label2D: [312, 444],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [0.35, 2.35, -0.35],
    cameraTarget: [0.96, 1.24, -1.32],
  },
  // === 6. ADDITIONAL LINES VERIFIED ON GIW & ECCS+EGR DIAGRAMS ===
  {
    id: 'T_AIR_ZL',
    code: 'З/Л',
    oemCode: 'Фильтр (зима/лето)',
    name: 'Термоклапан и заслонка «зима/лето»',
    subsystem: 'carb_tees',
    importance: 'important',
    importanceLabel: 'Важная (GIW / ECCS)',
    color: '#0284C7',
    fromPortId: 'man_right_tee_src',
    toPortId: 'airfilter_zl',
    fromLabel: 'Впускной коллектор → термоклапан в корпусе фильтра',
    toLabel: 'Вакуумный двигатель заслонки «зима/лето» (в хоботе)',
    innerDiameterMm: 4,
    lengthCm: 52,
    material: 'Силикон (термостойкий)',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'Оба клапана спрятаны внутри корпуса воздушного фильтра',
    purpose:
      'Показана на схемах GIW и ECCS+EGR («Датчик температуры» → «Вакуумный двигатель»). На холодную открывает забор тёплого воздуха от экрана выпуска, чтобы карбюратор не обмерзал.',
    symptomIfBroken:
      'Обмерзание карбюратора зимой, потеря мощности летом (если залипла на горячий воздух), подсос через снятую трубку.',
    howToCheck:
      'На холодную заслонка в хоботе должна быть закрыта на холодный забор; после прогрева — открываться.',
    beginnerTip:
      'Снимая «кастрюлю» фильтра, не забудьте пометить две тонкие трубки снизу — их часто рвут или забывают надеть!',
    path3D: [
      PORT_ANCHORS.man_right_tee_src.position,
      PORT_ANCHORS.airfilter_zl.position,
    ],
    path2D: 'M 460 150 L 320 90',
    label2D: [390, 118],
    clampCount: 2,
    teeCount: 1,
    cameraPos: [0.35, 2.35, -0.35],
    cameraTarget: [0.35, 1.82, -0.45],
  },
  {
    id: 'T_AIR_COMP',
    code: 'КХХ',
    oemCode: 'Фильтр (комп. ХХ)',
    name: 'Компенсатор ХХ (термоклапан воздуха)',
    subsystem: 'carb_tees',
    importance: 'ecology',
    importanceLabel: 'Доп. (GIW / ECCS)',
    color: '#0EA5E9',
    fromPortId: 'airfilter_comp',
    toPortId: 'man_lower_front',
    fromLabel: 'Корпус фильтра · Компенсатор х.х.',
    toLabel: 'Впускной коллектор (под карбюратором)',
    innerDiameterMm: 4,
    lengthCm: 42,
    material: 'Силикон / МБС резина',
    vacuumType: 'Manifold (постоянный)',
    directionNote: 'При перегреве под капотом подпускает доп. воздух из фильтра',
    purpose:
      'Биметаллический клапан в корпусе фильтра (на GIW — «термоклапан впуска воздуха во впускной коллектор», на ECCS — «Компенсатор х.х.»). Стабилизирует холостые обороты в сильную жару.',
    symptomIfBroken:
      'В жару глохнет в пробках или, наоборот, постоянно подсасывает лишний воздух и задирает ХХ.',
    howToCheck:
      'На прогретом моторе снимите трубку со стороны коллектора и заглушите пальцем: если ХХ упал — клапан подклинил открытым.',
    beginnerTip:
      'Если перешли на нулевик/Солекс и сняли штатную «кастрюлю», обязательно заглушите ответный штуцер на коллекторе!',
    path3D: [
      PORT_ANCHORS.airfilter_comp.position,
      PORT_ANCHORS.man_lower_front.position,
    ],
    path2D: 'M 520 150 L 420 260',
    label2D: [470, 200],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-0.35, 2.35, -0.35],
    cameraTarget: [-0.25, 1.82, -0.45],
  },
  {
    id: 'T_TVV',
    code: 'TVV',
    oemCode: 'Термовакуумный (ОЖ)',
    name: 'Термо-вакуумный клапан в рубашке ОЖ (TVV)',
    subsystem: 'egr',
    importance: 'important',
    importanceLabel: 'Доп. (GIW)',
    color: '#15803D',
    fromPortId: 'tvv_coolant',
    toPortId: 'egr_bpt_in',
    fromLabel: 'Карбюратор → TVV в рубашке ОЖ коллектора',
    toLabel: 'Клапан B.P.T. / EGR (на прогретом моторе)',
    innerDiameterMm: 4,
    lengthCm: 36,
    material: 'Силикон (термостойкий)',
    vacuumType: 'Ported (при газе)',
    directionNote: 'Перекрывает вакуум на EGR/продувку, пока антифриз холодный',
    purpose:
      'На схеме GIW показан слева на фиолетовой рубашке охлаждения коллектора. Защищает двигатель от неустойчивого прогрева: открывается только при прогретой ОЖ (обычно ~50–60 °C).',
    symptomIfBroken:
      'Обломанные пластиковые носики (от старости!) дают сильный подсос воздуха и мешают прогреву.',
    howToCheck:
      'На холодном моторе клапан не должен продуваться; на полностью прогретом — свободно пропускает воздух.',
    beginnerTip:
      'Не дёргайте старые шланги с пластикового TVV вбок — сначала аккуратно разрежьте вдоль носика канцелярским ножом.',
    path3D: [
      PORT_ANCHORS.tvv_coolant.position,
      PORT_ANCHORS.egr_bpt_in.position,
    ],
    path2D: 'M 240 280 L 420 260',
    label2D: [330, 270],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [0.35, 2.25, -1.55],
    cameraTarget: [0.1, 1.18, -0.88],
  },
  {
    id: 'T_EVAP_TANK',
    code: 'БАК',
    oemCode: 'Магистраль EVAP',
    name: '[Адсорбер 5/5] Трубка паров из бензобака',
    subsystem: 'canister',
    importance: 'important',
    importanceLabel: 'Вентиляция бака',
    color: '#475569',
    fromPortId: 'can_tank_in',
    toPortId: 'can_p2_mid',
    fromLabel: 'Металлическая трубка от бензобака',
    toLabel: 'Адсорбер 14950 · Центральный ввод (сверху/снизу)',
    innerDiameterMm: 6,
    lengthCm: 35,
    material: 'Топливостойкий (МБС)',
    vacuumType: 'Вентиляция / пары',
    directionNote: 'НЕ вакуумная линия! Отводит пары бензина из топливного бака',
    purpose:
      'Хорошо видна на схемах GIW («из бензобака») и ECCS+EGR («Топливный бак»). Это 5-я трубка возле 4 рабочих шлангов адсорбера 14950 — выравнивает давление в баке и отводит пары в уголь.',
    symptomIfBroken:
      'Запах бензина у крыла; если пережать/заглушить наглухо — пшик при открытии пробки бака и смятый бак/трудная подача топлива.',
    howToCheck:
      'При откручивании пробки бака не должно быть сильного вакуума. Проверьте МБС-резину на трещины.',
    beginnerTip:
      'Если снимаете адсорбер 14950, НИКОГДА не глушите трубку из бензобака болтом — оставьте вентиляцию через мини-фильтр или клапан!',
    path3D: [
      PORT_ANCHORS.can_tank_in.position,
      PORT_ANCHORS.can_p2_mid.position,
    ],
    path2D: 'M 940 50 L 940 96',
    label2D: [940, 74],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [-2.25, 2.25, -2.35],
    cameraTarget: [-1.85, 1.15, -0.92],
  },
  {
    id: 'T_AIV_AIR',
    code: 'AIV',
    oemCode: 'Патрубок A.I.V.',
    name: 'Толстый воздушный патрубок A.I.V. (фильтр → выпуск)',
    subsystem: 'boost_eai',
    importance: 'ecology',
    importanceLabel: 'Экология (GIW / ECCS)',
    color: '#A16207',
    fromPortId: 'aiv_valve',
    toPortId: 'eai_cut_port',
    fromLabel: 'Корпус воздушного фильтра → клапан A.I.V.',
    toLabel: 'Выпускной коллектор (перед катализатором и лямбдой)',
    innerDiameterMm: 10,
    lengthCm: 65,
    material: 'Толстый армированный / гофра',
    vacuumType: 'Вентиляция / пары',
    directionNote: 'Управляется вакуумом от соленоида A.I.V. (ветка H3 / 14956V)',
    purpose:
      'На схемах GIW и ECCS+EGR это толстый канал подачи чистого воздуха из «кастрюли» фильтра прямо в выпускной коллектор для дожига СО в катализаторе.',
    symptomIfBroken:
      'Рёв и сечение выхлопа под капотом, ложно-бедный сигнал на лямбда-зонде (высокий расход!).',
    howToCheck:
      'Проверьте герметичность мембраны клапана A.I.V. и лепестковых клапанов — газы не должны дуть обратно в фильтр.',
    beginnerTip:
      'Если прогорает клапан A.I.V. — система экологии глушится на фланце, а вакуумная трубка H3 надёжно заглушается.',
    path3D: [
      PORT_ANCHORS.aiv_valve.position,
      PORT_ANCHORS.eai_cut_port.position,
    ],
    path2D: 'M 546 236 L 852 236',
    label2D: [700, 224],
    clampCount: 2,
    teeCount: 0,
    cameraPos: [2.65, 2.35, 1.15],
    cameraTarget: [1.92, 1.12, 0.50],
  },
];

export const SYMPTOM_CASES: SymptomCase[] = [
  {
    id: 'rough_idle',
    title: 'Плавают обороты холостого хода',
    description: 'Стрелка тахометра гуляет, мотор потряхивает на светофорах.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'H18', likelihood: 'Очень вероятно', note: '4-я трубка адсорбера (22310B L=410) идёт прямо на постоянный вакуум коллектора!' },
      { id: 'H2', likelihood: 'Очень вероятно', note: 'Выделенная жёлтым 22310A (L=600) к Boost Sensor — при утечке смесь сбивается.' },
      { id: 'H5', likelihood: 'Часто', note: 'Короткая перемычка 40 мм под левым тройником 14960 часто рвётся незаметно.' },
      { id: 'T_PCV', likelihood: 'Часто', note: 'Забитый клапан PCV или треснувший шланг 8 мм.' },
      { id: 'T_WUT', likelihood: 'Проверить', note: 'Если обороты меняются при нажатии на тормоз.' },
    ],
    extraChecks: [
      'Проверьте посадку двух тройников 14960 — пластик от старости трескается.',
      'Проверьте резиновую подушку под карбюратором Hitachi.',
    ],
  },
  {
    id: 'fuel_smell',
    title: 'Пахнет бензином у правого крыла / под капотом',
    description: 'После стоянки или в движении чувствуется запах паров топлива.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'H17', likelihood: 'Очень вероятно', note: '3-я трубка адсорбера (22320M / 14912M) вентилирует поплавковую камеру.' },
      { id: 'H16', likelihood: 'Очень вероятно', note: '2-я трубка адсорбера (22320N L=400) — пары топлива.' },
      { id: 'H15', likelihood: 'Часто', note: '1-я трубка (22310A L=260) не открывает верхний клапан продувки адсорбера.' },
      { id: 'H18', likelihood: 'Часто', note: '4-я трубка (22310B L=410) не переключает второй клапан адсорбера.' },
    ],
    extraChecks: [
      'Проверьте нижний дренаж и металлический подвод от бака под адсорбером 14950.',
      'Заменяйте 6-мм линии (22320N, 14912M) только маслобензостойким (МБС) шлангом.',
    ],
  },
  {
    id: 'hesitation',
    title: 'Провал при нажатии на газ / жрёт бензин',
    description: 'Мотор думает секунду перед разгоном, расход вырос.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'H1', likelihood: 'Очень вероятно', note: 'Шланг 22320F к Boost Sensor (MAP) — ЭБУ не видит нагрузку.' },
      { id: 'H2', likelihood: 'Очень вероятно', note: '22310A (L=600) или забитый демпфер/жиклёр 14958Q.' },
      { id: 'T_DIST', likelihood: 'Часто', note: 'Не работает вакуумный корректор трамблера.' },
      { id: 'H8', likelihood: 'Проверить', note: 'Трубка L=130 на грибок EGR (если клапан подклинил).' },
    ],
    extraChecks: [
      'Выставьте базовый УОЗ стробоскопом (сняв и заглушив трубку трамблера).',
      'Проверьте уровень бензина в смотровом окошке карбюратора.',
    ],
  },
  {
    id: 'stalls_braking',
    title: 'Глохнет при сбросе газа или торможении',
    description: 'Обороты резко падают до нуля при подъезде к светофору.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'H10', likelihood: 'Очень вероятно', note: 'Нижняя линия 22310B (L=370) под карбюратором (демпфер заслонки).' },
      { id: 'T_WUT', likelihood: 'Очень вероятно', note: 'Утечка в усилителе тормозов или его обратном клапане.' },
      { id: 'H14', likelihood: 'Часто', note: 'Слетела трубка или заглушка TO A/C на правом тройнике 14960.' },
    ],
    extraChecks: [
      'Отрегулируйте обороты ХХ: 750 ± 50 об/мин (МКПП) или 850 ± 50 (АКПП).',
    ],
  },
  {
    id: 'cold_start',
    title: 'Плохой холодный запуск / заливает свечи',
    description: 'Заводится и сразу глохнет утром, чёрный дым при прогреве.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'H9', likelihood: 'Очень вероятно', note: 'Обвод 22310B (L=180) на привод/мембрану пуска.' },
      { id: 'H6', likelihood: 'Часто', note: 'Трубка L=120 от левого тройника 14960 к карбюратору.' },
    ],
    extraChecks: [
      'Проверьте зазор свечей (0.8–0.9 мм) и работу подогрева биметаллической пружины подсоса.',
    ],
  },
  {
    id: 'hard_brake',
    title: 'Тяжёлая педаль тормоза / шипение',
    description: 'Тормозить приходится с усилием, педаль жёсткая.',
    severity: 'high',
    suspectHoseIds: [
      { id: 'T_WUT', likelihood: 'Критически вероятно', note: 'Трещина в армированном шланге 10 мм или залип обратный клапан ВУТ.' },
    ],
    extraChecks: [
      'Обратный клапан обязан продуваться только в сторону впускного коллектора.',
    ],
  },
];

export const SPEC_GROUPS: SpecGroup[] = [
  {
    id: 'tune',
    title: 'Основные регулировки GA16DS (P10, 1993)',
    rows: [
      { label: 'Холостой ход (МКПП — 1.6 SLX 5MT)', value: '750 ± 50 об/мин', note: 'Прогретый мотор, потребители выключены (для АКПП — 850 ± 50)' },
      { label: 'Холостой ход (АКПП)', value: '850 ± 50 об/мин', note: 'Положение N или P (справочно)' },
      { label: 'Базовый УОЗ', value: '12° ± 2° до ВМТ', note: 'Для части EU с катализатором и ECCS УОЗ корректирует ЭБУ по оптическому ДПКВ в трамблёре — сверьте с наклейкой!' },
      { label: 'Содержание CO на ХХ', value: '1.5 ± 0.5 %', note: 'Винт качества (под пломбой)' },
      { label: 'Разрежение во впуске', value: '55–68 кПа', note: '16–20 inHg / -0.55…-0.68 бар' },
    ],
  },
  {
    id: 'oem_lengths',
    title: 'Заводские длины со схемы U223A 0003 (1993 г.)',
    rows: [
      { label: '22310A к клапану 14958Q (жёлт.)', value: '600 мм · Ø4', note: 'Плюс отрезок 22320F (~140 мм) до Boost Sensor' },
      { label: '22310B к EAI Cut/V (стрелка H3)', value: '560 мм · Ø4', note: 'От верхнего порта левого тройника 14960' },
      { label: '22310B / 22310A короткие', value: '40 / 90 / 120 / 130 / 180 / 370 мм', note: 'Тройники 14960, соленоид 14956V, EGR/BPT, обвод карбюратора' },
      { label: 'Адсорбер 14950 (все 4 трубки)', value: '260 / 400 / 420 / 410 мм', note: '22310A · 22320N (14911E) · 14912M (14911E) · 22310B' },
    ],
  },
  {
    id: 'carb_valves',
    title: 'Карбюратор Hitachi, свечи и клапаны',
    rows: [
      { label: 'Уровень топлива (окошко)', value: 'По центру', note: 'На заведённом авто, ровная площадка' },
      { label: 'Поплавок (верх / низ)', value: '9.5–10.5 / 43–44 мм', note: 'От кромки поплавка до крышки' },
      { label: 'Свечи зажигания / зазор', value: 'NGK BKR5E · 0.8–0.9 мм', note: 'Порядок работы: 1–3–4–2' },
      { label: 'Клапаны (горяч.): впуск / выпуск', value: '0.26–0.34 / 0.34–0.42 мм', note: 'Регулировочные шайбы' },
    ],
  },
  {
    id: 'materials',
    title: 'Какие шланги покупать для замены',
    rows: [
      { label: 'Трубки 22310A / 22310B / 22320F', value: 'Ø 4 мм (ID)', note: 'Силикон вакуумный (стенка 2–3 мм; оригинал ~3.5 мм)' },
      { label: 'Пары 22320N и 22320M/14912M', value: 'Ø 6 мм (ID)', note: 'ТОЛЬКО маслобензостойкий (МБС) шланг!' },
      { label: 'Вентиляция картера PCV', value: 'Ø 8 мм (ID)', note: 'Маслобензостойкий (МБС)' },
      { label: 'ВУТ тормозов', value: 'Ø 10 мм (ID)', note: 'Строго толстостенный армированный вакуумный' },
    ],
  },
];

export const GLOSSARY: GlossaryItem[] = [
  {
    term: '14950',
    full: 'Угольный адсорбер EVAP',
    explain: 'Бачок в правом заднем углу по ходу движения (слева, если стоять лицом к капоту, напротив ВУТ) с двумя верхними грибками и 4 трубками. Улавливает пары бензина из бака и поплавковой камеры.',
  },
  {
    term: '14958Q',
    full: 'Клапан задержки вакуума / демпфер',
    explain: 'В каталоге Nissan EPC — Vacuum Delay Valve Assembly (на схеме ECCS «Уравнительный резервуар»). Стоит между жёлтой трубкой 22310A (L=600) и 22320F к датчику Boost Sensor.',
  },
  {
    term: '14956V',
    full: 'Электроклапан управления вакуумом (VSV)',
    explain: 'По каталогу Nissan EPC — Solenoid Valve Assembly. Управляется блоком ECCS, сидит прямо под левым тройником 14960 на короткой перемычке 22310B (L=40 мм).',
  },
  {
    term: '14911E',
    full: 'Пружинный хомут (Clamp-Hose)',
    explain: 'На схеме U223A 0003 используется ровно 4 штуки: по обоим концам 6-мм топливостойких трубок H16 (22320N) и H17 (14912M).',
  },
  {
    term: '14960',
    full: 'Пластиковый тройник 4 мм',
    explain: 'На схеме два таких тройника: левый (EAI / 14956V / H6) и правый (22310A L=40 / L=90 / TO A/C / 22310A L=260 на адсорбер).',
  },
  {
    term: 'Boost Sensor',
    full: 'Датчик абсолютного давления (MAP)',
    explain: 'На атмосферном GA16DS измеряет разрежение во впуске для точного управления карбюратором и опережением.',
  },
  {
    term: 'EAI Cut/V (A.I.V.)',
    full: 'Система подачи вторичного воздуха',
    explain: 'Клапан A.I.V. подаёт свежий воздух из фильтра в выпускной коллектор перед катализатором для дожига СО. Управляется электроклапаном от блока E.C.C. (стрелка H3 на U223A 0003).',
  },
  {
    term: '22472J',
    full: 'Крепёжный хомут / кронштейн (Clamp)',
    explain: 'Важно: по каталогу Nissan EPC код 22472J — это НЕ термоклапан, а крепёжный хомут/кронштейн (Clamp-High Tension Cable / Retainer), удерживающий трубку и проводку справа от карбюратора.',
  },
  {
    term: 'TVV',
    full: 'Термовакуумный клапан (в рубашке ОЖ)',
    explain: 'Показан отдельно на схеме GIW. Закрыт на холодном моторе и открывается после прогрева ОЖ — отсекает продувку адсорбера и EGR во время прогрева.',
  },
  {
    term: 'B.P.T.',
    full: 'Клапан противодавления выхлопа',
    explain: 'Соединён толстой трубкой с выпускным коллектором. Позволяет EGR открываться только под реальной нагрузкой, а не на холостом ходу.',
  },
  {
    term: 'Компенсатор х.х.',
    full: 'Термоклапан впуска воздуха в коллектор',
    explain: 'Стоит внутри корпуса воздушного фильтра рядом с датчиком температуры «зима/лето». Помогает не глохнуть в жару на ХХ.',
  },
  {
    term: 'E.C.C. (ECCS)',
    full: 'Электронный блок управления карбюратором',
    explain: 'Управляет э/м клапанами смеси (duty), отсечки топлива, A.I.V., EGR и контейнером. Получает сигналы от датчика разрежения, лямбды, ДТОЖ, ГУР и сцепления.',
  },
  {
    term: 'ДПКВ (трамблёр)',
    full: 'Датчик угла коленвала',
    explain: 'На европейских версиях GA16DS с катализатором стоит внутри трамблёра вместо вакуумного корректора — угол опережения регулирует ЭБУ.',
  },
  {
    term: 'ГУР (выключатель)',
    full: 'Датчик давления масла рулевого управления',
    explain: 'Сообщает блоку E.C.C., когда вы крутите руль на месте, чтобы чуть поднять обороты ХХ и не заглохнуть.',
  },
  {
    term: 'Manifold / Ported',
    full: 'Два типа вакуума',
    explain: 'Manifold есть всегда (даже на ХХ). Ported берётся выше заслонки и появляется только при нажатии на газ.',
  },
];

// Unified cross-reference: which of the 3 schematics show each hose
export const HOSE_SCHEMAS: Record<string, ('u223a' | 'logic' | 'eccs')[]> = {
  H1: ['u223a', 'logic', 'eccs'],
  H2: ['u223a', 'logic', 'eccs'],
  H3: ['u223a', 'logic', 'eccs'],
  H4: ['u223a'],
  H5: ['u223a'],
  H6: ['u223a'],
  H7: ['u223a', 'logic', 'eccs'],
  H8: ['u223a', 'logic', 'eccs'],
  H9: ['u223a'],
  H10: ['u223a'],
  H11: ['u223a'],
  H12: ['u223a'],
  H13: ['u223a'],
  H14: ['u223a'],
  H15: ['u223a', 'logic', 'eccs'],
  H16: ['u223a', 'logic', 'eccs'],
  H17: ['u223a', 'logic', 'eccs'],
  H18: ['u223a', 'logic', 'eccs'],
  T_DIST: ['eccs'],
  T_PCV: [],
  T_WUT: ['logic'],
  T_AIR_ZL: ['logic', 'eccs'],
  T_AIR_COMP: ['logic', 'eccs'],
  T_TVV: ['logic'],
  T_EVAP_TANK: ['logic', 'eccs'],
  T_AIV_AIR: ['logic', 'eccs'],
};

export const HOSE_MAP: Record<string, VacuumHose> = Object.fromEntries(
  VACUUM_HOSES.map((h) => [h.id, h]),
);
