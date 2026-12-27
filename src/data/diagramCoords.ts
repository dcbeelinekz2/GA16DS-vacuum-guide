// Pixel-accurate coordinates mapped directly onto /assets/aistudio/image_97292faa.png (960 x 504)
// Factory Nissan FAST diagram U223A 0003 — Nissan Primera P10 1.6 SLX (GA16DS, 1993)

export const DIAGRAM_WIDTH = 960;
export const DIAGRAM_HEIGHT = 504;

export interface DiagramHosePath {
  hoseId: string;
  d: string;
  start: [number, number];
  end: [number, number];
  labelPos: [number, number];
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

// All 18 hoses visible on the attached U223A 0003 drawing traced directly over the PNG artwork
export const DIAGRAM_HOSE_PATHS: DiagramHosePath[] = [
  // === Yellow-highlighted Boost Sensor branch ===
  {
    hoseId: 'H1', // 22320F (14958Q -> TO BOOST SENSOR)
    d: 'M 134 212 L 99 194',
    start: [134, 212],
    end: [99, 194],
    labelPos: [108, 182],
  },
  {
    hoseId: 'H2', // 22310A (L=600) — yellow highlighted hose!
    d: 'M 161 229 C 179 245, 204 261, 224 246 C 242 232, 255 218, 267 232 C 272 240, 271 262, 271 278',
    start: [271, 278],
    end: [161, 229],
    labelPos: [215, 240],
  },
  // === EAI Cut/V branch ===
  {
    hoseId: 'H3', // TO EAI CUT/V
    d: 'M 232 148 C 216 186, 200 226, 168 194',
    start: [232, 148],
    end: [168, 194],
    labelPos: [192, 194],
  },
  // === Left T-fitting 14960 hoses ===
  {
    hoseId: 'H4', // 22310B (L=560)
    d: 'M 278 192 C 272 162, 256 122, 232 148',
    start: [232, 148],
    end: [278, 192],
    labelPos: [258, 134],
  },
  {
    hoseId: 'H5', // 22310B (L=40) — tee 14960 down to solenoid 14956V
    d: 'M 278 214 L 278 276',
    start: [278, 214],
    end: [278, 276],
    labelPos: [294, 248],
  },
  {
    hoseId: 'H6', // 22310B (L=120) — tee 14960 to carburetor left port
    d: 'M 284 206 C 306 248, 338 258, 364 246',
    start: [284, 206],
    end: [364, 246],
    labelPos: [324, 234],
  },
  // === EGR & BPT cluster ===
  {
    hoseId: 'H7', // 22310B (L=120) — carb/BPT link
    d: 'M 374 256 C 388 260, 396 272, 386 286',
    start: [374, 256],
    end: [386, 286],
    labelPos: [378, 274],
  },
  {
    hoseId: 'H8', // 22310B (L=130) — BPT to EGR mushroom
    d: 'M 350 316 C 334 308, 336 294, 354 288',
    start: [354, 288],
    end: [350, 316],
    labelPos: [322, 302],
  },
  // === Carburetor center & right T-fitting 14960 ===
  {
    hoseId: 'H9', // 22310B (L=180)
    d: 'M 422 252 C 420 264, 412 276, 404 286',
    start: [422, 252],
    end: [404, 286],
    labelPos: [426, 274],
  },
  {
    hoseId: 'H10', // 22310B (L=370)
    d: 'M 454 288 C 476 298, 514 282, 540 264',
    start: [454, 288],
    end: [540, 264],
    labelPos: [498, 286],
  },
  {
    hoseId: 'H11', // 22310B (L=240) — upper outer arch
    d: 'M 474 182 C 510 148, 554 174, 570 210',
    start: [474, 182],
    end: [570, 210],
    labelPos: [524, 152],
  },
  {
    hoseId: 'H12', // 22310A (L=40) — short link into right 14960 tee
    d: 'M 526 206 C 538 206, 550 212, 562 214',
    start: [526, 206],
    end: [562, 214],
    labelPos: [544, 194],
  },
  {
    hoseId: 'H13', // 22310B (L=90) — short vertical/angled manifold feed to right tee
    d: 'M 554 226 C 562 222, 566 220, 570 218',
    start: [554, 226],
    end: [570, 218],
    labelPos: [568, 206],
  },
  {
    hoseId: 'H14', // TO A/C branch
    d: 'M 564 224 C 580 232, 594 238, 610 240',
    start: [564, 224],
    end: [610, 240],
    labelPos: [596, 248],
  },
  // === Charcoal Canister 14950 — ALL 4 FACTORY HOSES ===
  {
    hoseId: 'H15', // 22310A (L=260) — top #1 valve
    d: 'M 588 218 C 660 232, 745 236, 788 216 C 810 205, 818 192, 826 184',
    start: [588, 218],
    end: [826, 184],
    labelPos: [718, 218],
  },
  {
    hoseId: 'H16', // 22320N (L=400) — #2 purge hose (Ø6 mm МБС)
    d: 'M 552 246 C 632 256, 725 256, 786 228 C 810 218, 824 209, 834 204',
    start: [552, 246],
    end: [834, 204],
    labelPos: [706, 242],
  },
  {
    hoseId: 'H17', // 22320M / 14912M — #3 float bowl vent (Ø6 mm МБС)
    d: 'M 542 276 C 600 248, 670 264, 738 258 C 782 254, 820 238, 842 224',
    start: [542, 276],
    end: [842, 224],
    labelPos: [706, 260],
  },
  {
    hoseId: 'H18', // 22310B (L=410) — #4 lower manifold signal (Ø4 mm)
    d: 'M 536 294 C 588 268, 646 286, 726 274 C 778 266, 818 252, 842 240',
    start: [536, 294],
    end: [842, 240],
    labelPos: [712, 282],
  },
];

export const DIAGRAM_HOSE_MAP: Record<string, DiagramHosePath> = Object.fromEntries(
  DIAGRAM_HOSE_PATHS.map((p) => [p.hoseId, p]),
);

// Clickable hotspots over major components on the factory diagram
export const DIAGRAM_HOTSPOTS: DiagramHotspot[] = [
  { componentId: 'boost_sensor', label: 'Boost Sensor', x: 18, y: 150, w: 92, h: 46, accent: '#EAB308' },
  { componentId: 'damper_14958', label: '14958Q', x: 128, y: 204, w: 40, h: 38, accent: '#F59E0B' },
  { componentId: 'solenoid_14956', label: '14956V', x: 235, y: 278, w: 44, h: 40, accent: '#F59E0B' },
  { componentId: 'tee_left', label: 'Тройник 14960', x: 266, y: 186, w: 28, h: 30, accent: '#2563EB' },
  { componentId: 'egr', label: 'EGR', x: 344, y: 294, w: 54, h: 52, accent: '#059669' },
  { componentId: 'carburetor', label: 'Карбюратор', x: 422, y: 206, w: 94, h: 86, accent: '#2563EB' },
  { componentId: 'tvv', label: '22472J', x: 522, y: 236, w: 42, h: 32, accent: '#15803D' },
  { componentId: 'tee_right', label: 'Тройник 14960', x: 560, y: 204, w: 30, h: 28, accent: '#2563EB' },
  { componentId: 'canister', label: 'Адсорбер 14950 (4)', x: 816, y: 162, w: 92, h: 132, accent: '#7C3AED' },
];
