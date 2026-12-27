// Pixel-accurate coordinates measured directly on /assets/aistudio/image_97292faa.png (960 x 504)
// Factory Nissan FAST diagram U223A 0003 — Nissan Primera P10 1.6 SLX (GA16DS, 1993)

export const DIAGRAM_WIDTH = 960;
export const DIAGRAM_HEIGHT = 504;

export interface DiagramLabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DiagramHosePath {
  hoseId: string;
  d: string;
  start: [number, number];
  end: [number, number];
  labelPos: [number, number];
  labelBox: DiagramLabelBox; // Exact bounding box over the printed OEM part number on U223A 0003
}

export interface DiagramHotspot {
  componentId: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: string;
}

// All 18 hoses visible on U223A 0003 — anchored to both their printed part number boxes and hose curves
export const DIAGRAM_HOSE_PATHS: DiagramHosePath[] = [
  // === Yellow-highlighted Boost Sensor branch ===
  {
    hoseId: 'H1', // 22320F (14958Q -> TO BOOST SENSOR)
    d: 'M 140 219 L 118 205',
    start: [140, 219],
    end: [118, 205],
    labelPos: [65, 196],
    labelBox: { x: 34, y: 204, w: 62, h: 17 },
  },
  {
    hoseId: 'H2', // 22310A (L=600) — yellow highlighted hose!
    d: 'M 273 274 L 273 250 C 273 236, 256 234, 240 246 C 222 258, 200 258, 182 239',
    start: [273, 274],
    end: [182, 239],
    labelPos: [226, 232],
    labelBox: { x: 74, y: 244, w: 72, h: 33 },
  },
  // === EAI Cut/V branch ===
  {
    hoseId: 'H3', // TO EAI CUT/V
    d: 'M 186 222 L 154 176',
    start: [186, 222],
    end: [154, 176],
    labelPos: [115, 132],
    labelBox: { x: 52, y: 139, w: 126, h: 19 },
  },
  // === Left T-fitting 14960 & 14956V ===
  {
    hoseId: 'H4', // 22310B (L=560)
    d: 'M 284 214 C 282 182, 272 172, 260 186 C 246 204, 236 236, 218 242 C 204 246, 192 234, 184 222',
    start: [284, 214],
    end: [184, 222],
    labelPos: [358, 132],
    labelBox: { x: 292, y: 141, w: 132, h: 20 },
  },
  {
    hoseId: 'H5', // 22310B (L=40) — tee 14960 down to solenoid 14956V
    d: 'M 281 238 L 281 280',
    start: [281, 238],
    end: [281, 280],
    labelPos: [295, 348],
    labelBox: { x: 262, y: 356, w: 66, h: 36 },
  },
  {
    hoseId: 'H6', // 22310B (L=120) — upper label
    d: 'M 242 276 C 242 262, 264 256, 292 264 C 318 272, 344 274, 366 260',
    start: [242, 276],
    end: [366, 260],
    labelPos: [365, 198],
    labelBox: { x: 332, y: 206, w: 66, h: 35 },
  },
  // === EGR & BPT cluster ===
  {
    hoseId: 'H7', // 22310B (L=120) — lower label (BPT / EGR link)
    d: 'M 294 220 C 312 212, 328 236, 344 264 C 354 278, 364 284, 372 282',
    start: [294, 220],
    end: [372, 282],
    labelPos: [321, 280],
    labelBox: { x: 288, y: 288, w: 66, h: 36 },
  },
  {
    hoseId: 'H8', // 22310B (L=130) — BPT to EGR mushroom
    d: 'M 352 322 C 344 334, 346 346, 360 348 L 368 346',
    start: [352, 322],
    end: [368, 346],
    labelPos: [359, 352],
    labelBox: { x: 326, y: 360, w: 66, h: 35 },
  },
  // === Carburetor center & right T-fitting 14960 ===
  {
    hoseId: 'H9', // 22310B (L=180)
    d: 'M 372 270 C 380 282, 388 282, 396 272',
    start: [372, 270],
    end: [396, 272],
    labelPos: [457, 282],
    labelBox: { x: 424, y: 290, w: 66, h: 35 },
  },
  {
    hoseId: 'H10', // 22310B (L=370)
    d: 'M 382 256 L 474 200',
    start: [382, 256],
    end: [474, 200],
    labelPos: [479, 348],
    labelBox: { x: 446, y: 356, w: 66, h: 36 },
  },
  {
    hoseId: 'H11', // 22310B (L=240) — upper outer arch
    d: 'M 486 184 C 514 156, 548 150, 568 172 C 578 184, 583 200, 584 214',
    start: [486, 184],
    end: [584, 214],
    labelPos: [480, 117],
    labelBox: { x: 446, y: 125, w: 68, h: 36 },
  },
  {
    hoseId: 'H12', // 22310A (L=40) — short link into right 14960 tee
    d: 'M 526 220 C 534 226, 546 226, 554 222',
    start: [526, 220],
    end: [554, 222],
    labelPos: [558, 32],
    labelBox: { x: 525, y: 40, w: 66, h: 34 },
  },
  {
    hoseId: 'H13', // 22310B (L=90) — inner arch above right tee
    d: 'M 490 194 C 516 168, 542 166, 560 188 C 568 198, 572 208, 574 216',
    start: [490, 194],
    end: [574, 216],
    labelPos: [657, 104],
    labelBox: { x: 624, y: 112, w: 66, h: 35 },
  },
  {
    hoseId: 'H14', // TO A/C branch
    d: 'M 562 226 C 574 234, 586 237, 598 236',
    start: [562, 226],
    end: [598, 236],
    labelPos: [641, 214],
    labelBox: { x: 604, y: 222, w: 74, h: 24 },
  },
  // === Charcoal Canister 14950 — ALL 4 FACTORY HOSES ===
  {
    hoseId: 'H15', // 22310A (L=260) — #1 top thin hose to right tee 14960
    d: 'M 580 222 C 618 220, 648 212, 684 224 C 718 236, 752 224, 796 198',
    start: [580, 222],
    end: [796, 198],
    labelPos: [699, 137],
    labelBox: { x: 662, y: 145, w: 74, h: 35 },
  },
  {
    hoseId: 'H16', // 22320N (L=400) — #2 purge hose (Ø6 mm МБС)
    d: 'M 568 310 C 578 284, 596 268, 626 264 C 674 258, 732 248, 786 224',
    start: [568, 310],
    end: [786, 224],
    labelPos: [739, 172],
    labelBox: { x: 702, y: 180, w: 74, h: 35 },
  },
  {
    hoseId: 'H17', // 22320M / 14912M — #3 float bowl vent (Ø6 mm МБС)
    d: 'M 562 262 C 594 260, 628 274, 672 276 C 718 276, 760 258, 804 236',
    start: [562, 262],
    end: [804, 236],
    labelPos: [782, 298],
    labelBox: { x: 684, y: 306, w: 196, h: 38 },
  },
  {
    hoseId: 'H18', // 22310B (L=410) — #4 lower manifold signal (Ø4 mm)
    d: 'M 544 304 C 588 304, 640 296, 692 288 C 736 280, 768 268, 796 254',
    start: [544, 304],
    end: [796, 254],
    labelPos: [648, 304],
    labelBox: { x: 614, y: 312, w: 68, h: 36 },
  },
];

export const DIAGRAM_HOSE_MAP: Record<string, DiagramHosePath> = Object.fromEntries(
  DIAGRAM_HOSE_PATHS.map((p) => [p.hoseId, p]),
);

// Clickable hotspots over major components on the factory diagram
export const DIAGRAM_HOTSPOTS: DiagramHotspot[] = [
  { componentId: 'boost_sensor', label: 'Boost Sensor', x: 10, y: 162, w: 94, h: 38, accent: '#EAB308' },
  { componentId: 'damper_14958', label: '14958Q', x: 142, y: 206, w: 38, h: 36, accent: '#F59E0B' },
  { componentId: 'solenoid_14956', label: '14956V', x: 242, y: 274, w: 46, h: 42, accent: '#F59E0B' },
  { componentId: 'tee_left', label: 'Тройник 14960', x: 272, y: 214, w: 24, h: 28, accent: '#2563EB' },
  { componentId: 'egr', label: 'EGR', x: 356, y: 312, w: 50, h: 50, accent: '#059669' },
  { componentId: 'carburetor', label: 'Карбюратор', x: 432, y: 218, w: 94, h: 86, accent: '#2563EB' },
  { componentId: 'tvv', label: '22472J', x: 520, y: 240, w: 36, h: 30, accent: '#15803D' },
  { componentId: 'tee_right', label: 'Тройник 14960', x: 552, y: 214, w: 28, h: 26, accent: '#2563EB' },
  { componentId: 'canister', label: 'Адсорбер 14950 (4)', x: 806, y: 168, w: 102, h: 128, accent: '#7C3AED' },
];

// === Unified 3-schema registry ===
export type SchemaId = 'u223a' | 'logic' | 'eccs';

export interface SchemaPin {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  hoseId?: string;
  componentId?: string;
}

export interface SchemaMeta {
  id: SchemaId;
  shortLabel: string;
  title: string;
  image: string;
  width: number;
  height: number;
  description: string;
}

export const SCHEMAS: Record<SchemaId, SchemaMeta> = {
  u223a: {
    id: 'u223a',
    shortLabel: 'FAST U223A',
    title: 'Каталожная схема Nissan FAST U223A 0003',
    image: 'assets/aistudio/image_97292faa.png',
    width: 960,
    height: 504,
    description: 'Точные заводские номера, длины трубок в миллиметрах и расположение тройников 14960.',
  },
  logic: {
    id: 'logic',
    shortLabel: 'Общая (GIW)',
    title: 'Цветная принципиальная схема трубок (GIW / ЭНИКО ТСО)',
    image: 'assets/aistudio/pipes_ga16ds_52fab454.png',
    width: 1019,
    height: 593,
    description: 'Наглядная логика подключения: ВУТ, фильтр «зима/лето», TVV, A.I.V., EGR/BPT, датчик разрежения и 4+1 трубка адсорбера.',
  },
  eccs: {
    id: 'eccs',
    shortLabel: 'ECCS + EGR',
    title: 'Схема «Модели с катализатором и E.G.R.»',
    image: 'assets/aistudio/934019u-960_037d83ee.jpg',
    width: 818,
    height: 614,
    description: 'Русская сервисная схема со всеми электроклапанами карбюратора, ЭБУ E.C.C., датчиками, катализатором и компенсатором ХХ.',
  },
};

// Pixel-verified clickable zones on pipes_ga16ds_52fab454.png (1019 x 593)
export const LOGIC_SCHEMA_PINS: SchemaPin[] = [
  { id: 'lg_zl', label: 'Заслонка зима/лето', x: 78, y: 42, w: 80, h: 48, color: '#0284C7', hoseId: 'T_AIR_ZL' },
  { id: 'lg_comp', label: 'Компенсатор ХХ', x: 160, y: 46, w: 72, h: 44, color: '#0EA5E9', hoseId: 'T_AIR_COMP' },
  { id: 'lg_wut', label: 'ВУТ (Ø10 мм)', x: 14, y: 266, w: 94, h: 90, color: '#DC2626', hoseId: 'T_WUT' },
  { id: 'lg_tvv', label: 'TVV (термоклапан)', x: 204, y: 274, w: 74, h: 66, color: '#15803D', hoseId: 'T_TVV' },
  { id: 'lg_float', label: 'Вент. поплавк. (Ø6)', x: 326, y: 242, w: 66, h: 52, color: '#A855F7', hoseId: 'H17' },
  { id: 'lg_carb', label: 'Карбюратор Hitachi', x: 392, y: 190, w: 158, h: 130, color: '#2563EB', componentId: 'carburetor' },
  { id: 'lg_sol_aiv', label: 'Э/м клапан (14956V)', x: 604, y: 222, w: 74, h: 78, color: '#F59E0B', componentId: 'solenoid_14956' },
  { id: 'lg_bpt', label: 'Клапан BPT', x: 710, y: 246, w: 92, h: 48, color: '#10B981', hoseId: 'H7' },
  { id: 'lg_egr', label: 'Клапан EGR', x: 734, y: 342, w: 88, h: 72, color: '#059669', hoseId: 'H8' },
  { id: 'lg_can_tank', label: 'Из бензобака', x: 918, y: 40, w: 50, h: 54, color: '#475569', hoseId: 'T_EVAP_TANK' },
  { id: 'lg_can', label: 'Адсорбер 14950 (4+1)', x: 874, y: 94, w: 120, h: 78, color: '#7C3AED', componentId: 'canister' },
  { id: 'lg_aiv', label: 'Клапан A.I.V.', x: 848, y: 214, w: 146, h: 82, color: '#CA8A04', hoseId: 'T_AIV_AIR' },
  { id: 'lg_damper', label: '14958Q демпфер', x: 870, y: 346, w: 34, h: 36, color: '#F59E0B', hoseId: 'H2' },
  { id: 'lg_boost', label: 'Датчик разрежения', x: 896, y: 318, w: 98, h: 66, color: '#EAB308', hoseId: 'H1' },
];

// Pixel-verified clickable zones on 934019u-960_037d83ee.jpg (818 x 614)
export const ECCS_SCHEMA_PINS: SchemaPin[] = [
  { id: 'ec_vac_eng', label: 'Вакуум. двиг. зима/лето', x: 184, y: 58, w: 62, h: 80, color: '#0284C7', hoseId: 'T_AIR_ZL' },
  { id: 'ec_temp_air', label: 'Датчик темп. фильтра', x: 444, y: 110, w: 60, h: 46, color: '#0284C7', hoseId: 'T_AIR_ZL' },
  { id: 'ec_comp', label: 'Компенсатор ХХ', x: 500, y: 118, w: 72, h: 36, color: '#0EA5E9', hoseId: 'T_AIR_COMP' },
  { id: 'ec_bpt', label: 'Клапан B.P.T.', x: 186, y: 244, w: 54, h: 64, color: '#10B981', hoseId: 'H7' },
  { id: 'ec_egr', label: 'Клапан E.G.R.', x: 244, y: 312, w: 60, h: 66, color: '#059669', hoseId: 'H8' },
  { id: 'ec_sol_evap', label: 'Э/к конт. и EGR (14956V)', x: 332, y: 242, w: 46, h: 52, color: '#F59E0B', componentId: 'solenoid_14956' },
  { id: 'ec_carb', label: 'Карбюратор и э/клапаны', x: 344, y: 176, w: 102, h: 120, color: '#2563EB', componentId: 'carburetor' },
  { id: 'ec_boost', label: 'Датчик + резервуар 14958Q', x: 506, y: 222, w: 54, h: 76, color: '#EAB308', hoseId: 'H1' },
  { id: 'ec_sol_aiv', label: 'Э/к управления A.I.V.', x: 604, y: 194, w: 42, h: 62, color: '#CA8A04', hoseId: 'H3' },
  { id: 'ec_aiv', label: 'Клапан A.I.V.', x: 668, y: 164, w: 76, h: 98, color: '#CA8A04', hoseId: 'T_AIV_AIR' },
  { id: 'ec_dist', label: 'Трамблёр / ДПКВ', x: 166, y: 394, w: 56, h: 94, color: '#D97706', hoseId: 'T_DIST' },
  { id: 'ec_can', label: 'Угольный контейнер', x: 278, y: 444, w: 68, h: 100, color: '#7C3AED', componentId: 'canister' },
  { id: 'ec_tank', label: 'Из топливного бака', x: 346, y: 454, w: 62, h: 30, color: '#475569', hoseId: 'T_EVAP_TANK' },
  { id: 'ec_heater', label: 'Нагреватель смеси', x: 396, y: 332, w: 56, h: 36, color: '#DC2626', componentId: 'manifold' },
];
