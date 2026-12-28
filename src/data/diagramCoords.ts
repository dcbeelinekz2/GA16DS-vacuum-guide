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

// All 18 printed entries on U223A 0003 — verified at 4× zoom on the sharpened factory scan (960 × 504 viewBox)
export const DIAGRAM_HOSE_PATHS: DiagramHosePath[] = [
  // === Yellow-highlighted Boost Sensor branch ===
  {
    hoseId: 'H1', // 22320F (14958Q -> TO BOOST SENSOR)
    d: 'M 140 217 L 117 203',
    start: [140, 217],
    end: [117, 203],
    labelPos: [65, 196],
    labelBox: { x: 34, y: 204, w: 62, h: 17 },
  },
  {
    hoseId: 'H2', // 22310A (L=600) — yellow highlighted hose!
    d: 'M 274 273 L 273 248 C 272 232, 258 228, 240 241 C 222 254, 204 252, 184 233',
    start: [274, 273],
    end: [184, 233],
    labelPos: [226, 232],
    labelBox: { x: 74, y: 244, w: 72, h: 33 },
  },
  // === EAI Cut/V dashed continuation arrow (continues H4 / 22310B L=560) ===
  {
    hoseId: 'H3', // TO EAI CUT/V (dashed arrow continuing from left end of H4)
    d: 'M 188 216 L 154 174',
    start: [188, 216],
    end: [154, 174],
    labelPos: [115, 132],
    labelBox: { x: 52, y: 139, w: 126, h: 19 },
  },
  // === Left T-fitting 14960 & 14956V ===
  {
    hoseId: 'H4', // 22310B (L=560) — top of left 14960 tee -> dashed arrow TO EAI CUT/V
    d: 'M 284 211 C 282 178, 268 178, 252 204 C 234 234, 214 238, 190 219',
    start: [284, 211],
    end: [190, 219],
    labelPos: [358, 132],
    labelBox: { x: 292, y: 141, w: 132, h: 20 },
  },
  {
    hoseId: 'H5', // 22310B (L=40) — tee 14960 bottom down to solenoid 14956V
    d: 'M 283 238 L 283 272',
    start: [283, 238],
    end: [283, 272],
    labelPos: [295, 348],
    labelBox: { x: 262, y: 356, w: 66, h: 36 },
  },
  {
    hoseId: 'H6', // 22310B (L=120) — upper label (right port of left 14960 tee -> metal pipe)
    d: 'M 293 217 C 310 202, 326 220, 342 246 C 348 254, 353 257, 358 256',
    start: [293, 217],
    end: [358, 256],
    labelPos: [365, 198],
    labelBox: { x: 332, y: 206, w: 66, h: 35 },
  },
  // === EGR & BPT cluster ===
  {
    hoseId: 'H7', // 22310B (L=120) — lower label (routes under left 14960 tee to EGR/BPT stub)
    d: 'M 242 266 C 254 246, 286 248, 314 264 C 334 274, 348 272, 360 266',
    start: [242, 266],
    end: [360, 266],
    labelPos: [321, 280],
    labelBox: { x: 288, y: 288, w: 66, h: 36 },
  },
  {
    hoseId: 'H8', // 22310B (L=130) — BPT to EGR mushroom
    d: 'M 358 318 C 344 324, 340 342, 354 344 L 366 338',
    start: [358, 318],
    end: [366, 338],
    labelPos: [359, 352],
    labelBox: { x: 326, y: 360, w: 66, h: 35 },
  },
  // === Carburetor center & right T-fitting 14960 ===
  {
    hoseId: 'H9', // 22310B (L=180) — metal pipe stub -> front-left carb nipple
    d: 'M 368 268 C 376 278, 386 260, 398 270',
    start: [368, 268],
    end: [398, 270],
    labelPos: [457, 282],
    labelBox: { x: 424, y: 290, w: 66, h: 35 },
  },
  {
    hoseId: 'H10', // 22310B (L=370) — loops around right side of carburetor body
    d: 'M 520 226 C 554 232, 580 242, 577 270 C 574 286, 558 288, 546 284',
    start: [520, 226],
    end: [546, 284],
    labelPos: [479, 348],
    labelBox: { x: 446, y: 356, w: 66, h: 36 },
  },
  {
    hoseId: 'H11', // 22310B (L=240) — inner shorter arch (leader points to [497, 187])
    d: 'M 498 192 C 516 172, 544 174, 554 214',
    start: [498, 192],
    end: [554, 214],
    labelPos: [480, 117],
    labelBox: { x: 446, y: 125, w: 68, h: 36 },
  },
  {
    hoseId: 'H12', // 22310A (L=40) — short link under clamp 22472J into left port of right 14960 tee
    d: 'M 528 218 C 536 222, 544 223, 552 222',
    start: [528, 218],
    end: [552, 222],
    labelPos: [558, 32],
    labelBox: { x: 525, y: 40, w: 66, h: 34 },
  },
  {
    hoseId: 'H13', // 22310B (L=90) — outer arch into top port of right 14960 tee (leader points to [569, 175])
    d: 'M 488 184 C 514 158, 548 156, 562 178 C 566 188, 567 198, 567 207',
    start: [488, 184],
    end: [567, 207],
    labelPos: [657, 104],
    labelBox: { x: 624, y: 112, w: 66, h: 35 },
  },
  {
    hoseId: 'H14', // TO A/C branch from right 14960 tee
    d: 'M 574 226 C 580 232, 588 236, 597 238',
    start: [574, 226],
    end: [597, 238],
    labelPos: [641, 214],
    labelBox: { x: 604, y: 222, w: 74, h: 24 },
  },
  // === Charcoal Canister 14950 — ALL 4 FACTORY HOSES (pixel-verified at 4× zoom) ===
  {
    hoseId: 'H15', // 22310A (L=260) — #1 top thin hose, NO clamps (tee 14960 right -> left dome upper)
    d: 'M 582 223 C 618 226, 636 206, 672 222 C 708 238, 740 232, 794 198',
    start: [582, 223],
    end: [794, 198],
    labelPos: [699, 137],
    labelBox: { x: 662, y: 145, w: 74, h: 35 },
  },
  {
    hoseId: 'H16', // 22320N (L=400) — #2 purge hose (Ø6 МБС), clamps 14911E BOTH ends (lower carb -> left dome lower)
    d: 'M 574 308 C 580 280, 594 266, 628 262 C 678 258, 728 252, 778 222',
    start: [574, 308],
    end: [778, 222],
    labelPos: [739, 172],
    labelBox: { x: 702, y: 180, w: 74, h: 35 },
  },
  {
    hoseId: 'H17', // 22320M / 14912M (1993!) — #3 float bowl vent (Ø6 МБС), clamps 14911E BOTH ends (mid carb -> right dome upper)
    d: 'M 574 264 C 606 262, 646 284, 696 276 C 740 268, 768 252, 794 232',
    start: [574, 264],
    end: [794, 232],
    labelPos: [782, 298],
    labelBox: { x: 684, y: 306, w: 196, h: 38 },
  },
  {
    hoseId: 'H18', // 22310B (L=410) — #4 lower manifold signal (Ø4), NO clamps (lower manifold -> right dome lower)
    d: 'M 546 300 C 594 294, 644 288, 694 278 C 736 270, 766 260, 794 252',
    start: [546, 300],
    end: [794, 252],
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
  { componentId: 'damper_14958', label: '14958Q (клапан задержки)', x: 142, y: 206, w: 38, h: 36, accent: '#F59E0B' },
  { componentId: 'solenoid_14956', label: '14956V (э/м клапан)', x: 242, y: 274, w: 46, h: 42, accent: '#F59E0B' },
  { componentId: 'tee_left', label: 'Тройник 14960', x: 272, y: 214, w: 24, h: 28, accent: '#2563EB' },
  { componentId: 'egr', label: 'EGR / BPT', x: 356, y: 312, w: 50, h: 50, accent: '#059669' },
  { componentId: 'carburetor', label: 'Карбюратор Hitachi', x: 432, y: 218, w: 94, h: 86, accent: '#2563EB' },
  { componentId: 'tvv', label: 'Хомут 22472J', x: 526, y: 216, w: 24, h: 28, accent: '#64748B' },
  { componentId: 'tee_right', label: 'Тройник 14960', x: 552, y: 212, w: 28, h: 24, accent: '#2563EB' },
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
