export type Vec3Tuple = [number, number, number];

export interface EngineComponentMeta {
  id: string;
  name: string;
  shortName: string;
  oemCode?: string;
  description: string;
  labelPos: Vec3Tuple;
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  beginnerTip: string;
}

export interface PortAnchor {
  id: string;
  componentId: string;
  label: string;
  shortLabel: string;
  position: Vec3Tuple;
}

// Verified REAL-CAR transverse engine bay coordinates for European LHD Nissan Primera P10 1.6 SLX (GA16DS, 1993)
// Cross-checked against primera-club.ru, nissanbook.ru, and factory Nissan FAST diagram U223A 0003.
//
// Coordinate convention (standing at the FRONT BUMPER facing the WINDSHIELD):
//   +Z = FRONT of car (radiator, electric fans, exhaust manifold with heat shield)
//   -Z = REAR of car (intake manifold, Hitachi carburetor, firewall, wiper cowl)
//   -X = LEFT side facing hood = RIGHT side of car ("по ходу движения справа", LHD passenger side):
//        battery + fuse box (front-left), timing chain/belts/alternator/PS tank (mid-left),
//        dual-dome charcoal canister 14950 (rear-left, OPPOSITE brake booster!), A/C FICD, tee 14960 (canister side)
//   +X = RIGHT side facing hood = LEFT side of car ("по ходу движения слева", LHD driver side):
//        coolant expansion tank + washer neck (front-right), gearbox + distributor (mid-right),
//        brake booster (rear-right firewall), Boost Sensor (MAP), damper 14958Q, solenoid 14956V, EAI Cut/V, EGR/BPT
//   +Y = UP (Y = 0 is lower bay floor)
//
// Note: Viewing from rear-driver corner (camera at [+X, +Y, -Z] looking toward [-X, 0, +Z]) reproduces
// the exact perspective of Nissan U223A 0003: FRONT arrow points up-left, Boost Sensor/14956V/EAI on the LEFT,
// and charcoal canister 14950 on the RIGHT.

export const ENGINE_COMPONENTS: Record<string, EngineComponentMeta> = {
  canister: {
    id: 'canister',
    name: 'Угольный адсорбер EVAP (4+1 трубка)',
    shortName: 'Адсорбер 14950',
    oemCode: '14950',
    description:
      'В реальной машине стоит в правом заднем углу по ходу движения (СЛЕВА у моторного щита, если стоять лицом к капоту), напротив ВУТ. Сверху два вакуумных грибка и 4 рабочие трубки (22310A L=260, 22320N L=400, 22320M/14912M, 22310B L=410) плюс 5-я центральная линия паров из бензобака.',
    labelPos: [-1.96, 1.48, -0.96],
    cameraPos: [-3.25, 2.35, -2.35],
    cameraTarget: [-1.72, 1.12, -0.92],
    beginnerTip:
      'Не глушите центральную трубку из бензобака наглухо — иначе в баке создастся вакуум или давление. Если перепутать 4 верхние трубки — появится запах бензина или плавающий ХХ.',
  },
  carburetor: {
    id: 'carburetor',
    name: 'Карбюратор Hitachi (серия 16010-)',
    shortName: 'Карбюратор',
    description:
      'Электронно-управляемый карбюратор Hitachi (каталожный префикс 16010-, не путать с ранними Datsun DCH/DCZ306). На европейских версиях с катализатором оснащён 4 электроклапанами (ускорительного насоса, отсечки топлива, ускоренного ХХ, качества смеси E.C.C.), выключателем дросселя и демпфером (Dashpot).',
    labelPos: [0.0, 1.62, -0.78],
    cameraPos: [0.45, 2.55, -2.65],
    cameraTarget: [0.0, 1.32, -0.78],
    beginnerTip:
      'Для доступа ко всем штуцерам снимите «кастрюлю» воздушного фильтра и сфотографируйте каждый шланг перед снятием.',
  },
  airfilter: {
    id: 'airfilter',
    name: 'Корпус воздушного фильтра («кастрюля»)',
    shortName: 'Воздушный фильтр',
    description:
      'Накрывает карбюратор сверху. Внутри корпуса спрятаны два термоклапана: (1) управления заслонкой «зима/лето» (вакуумный двигатель в хоботе) и (2) компенсатор холостого хода (впуск воздуха в коллектор в жару).',
    labelPos: [0.0, 2.04, -0.58],
    cameraPos: [-1.6, 3.05, -2.8],
    cameraTarget: [0.0, 1.55, -0.55],
    beginnerTip:
      'На схеме GIW оба клапана вынесены в рамку сверху слева, на схеме ECCS они показаны внутри «кастрюли» как «Датчик температуры» и «Компенсатор х.х.».',
  },
  boost_sensor: {
    id: 'boost_sensor',
    name: 'Датчик разрежения (Boost / MAP Sensor)',
    shortName: 'Boost Sensor',
    oemCode: '22320F',
    description:
      'Измеряет разрежение во впускном коллекторе (на русской схеме ECCS подписан как «Датчик давления наддува», на GIW — «датчик разрежения во впускном коллекторе»). На U223A 0003 выделен жёлтым: постоянный вакуум коллектора → 22310A (L=600) → демпфер / уравнительный резервуар 14958Q → 22320F → датчик.',
    labelPos: [2.02, 1.50, -0.62],
    cameraPos: [3.15, 2.25, -2.05],
    cameraTarget: [1.52, 1.24, -0.68],
    beginnerTip:
      'Пластиковый бочонок 14958Q (уравнительный резервуар) гасит пульсации впуска. Не выбрасывайте его при замене шланга на силикон!',
  },
  damper_14958: {
    id: 'damper_14958',
    name: 'Клапан задержки вакуума / демпфер',
    shortName: 'Клапан 14958Q',
    oemCode: '14958Q',
    description:
      'Небольшой пластиковый бочонок (по каталогу Nissan EPC — Vacuum Delay Valve Assembly) в разрыве между длинной трубкой 22310A (L=600) и коротким шлангом 22320F к датчику Boost Sensor (со стороны водителя). На схеме ECCS подписан как «Уравнительный резервуар».',
    labelPos: [1.62, 1.38, -0.78],
    cameraPos: [2.65, 2.15, -1.95],
    cameraTarget: [1.42, 1.24, -0.76],
    beginnerTip:
      'Проверьте, чтобы не был забит масляным налётом и не имел трещин на штуцерах (внутри жиклёр/демпфер с небольшим сопротивлением продуву).',
  },
  solenoid_14956: {
    id: 'solenoid_14956',
    name: 'Электроклапан управления вакуумом (VSV)',
    shortName: 'Клапан 14956V',
    oemCode: '14956V',
    description:
      'Управляется блоком E.C.C. Расположен под левым тройником 14960 на короткой перемычке 22310B (L=40). На разных комплектациях GA16DS управляет контуром A.I.V. либо контейнером EVAP/EGR.',
    labelPos: [1.02, 1.30, -1.06],
    cameraPos: [1.95, 2.15, -2.45],
    cameraTarget: [0.95, 1.18, -0.92],
    beginnerTip:
      'При обрыве проводки, окислении фишки или заклинивании соленоида страдает работа экологии и возможны плавающие обороты.',
  },
  egr: {
    id: 'egr',
    name: 'Клапан EGR («грибок») и BPT',
    shortName: 'EGR / BPT',
    description:
      'Установлены со стороны впускного коллектора (ближе к трамблеру). На всех 3 схемах подтверждена связка: выхлопная трубка давления → клапан противодавления B.P.T. → короткая трубка L=130 на верхний грибок EGR.',
    labelPos: [0.70, 1.38, -1.08],
    cameraPos: [1.55, 2.15, -2.55],
    cameraTarget: [0.68, 1.12, -0.94],
    beginnerTip:
      'Если шток EGR заклинит в открытом положении — двигатель будет троить и глохнуть на холостом ходу.',
  },
  tee_left: {
    id: 'tee_left',
    name: 'Тройник 14960 (ветка Boost / 14956V)',
    shortName: 'Тройник (В)',
    oemCode: '14960',
    description:
      'На схеме U223A 0003 находится слева (в реальной машине — со стороны водителя/трамблера). Соединяет 22310B (L=560), перемычку 22310B (L=40) к клапану 14956V и шланг 22310B (L=120) к карбюратору.',
    labelPos: [0.96, 1.50, -0.82],
    cameraPos: [1.85, 2.25, -2.25],
    cameraTarget: [0.88, 1.28, -0.82],
    beginnerTip:
      'Старые пластиковые тройники 14960 часто трескаются при снятии шлангов — держите 2 запасных металлических или нейлоновых 4 мм.',
  },
  tee_right: {
    id: 'tee_right',
    name: 'Тройник 14960 (ветка адсорбер / A/C)',
    shortName: 'Тройник (А)',
    oemCode: '14960',
    description:
      'На схеме U223A 0003 находится справа (ближе к адсорберу 14950, слева лицом к капоту). Сюда сходятся 22310A (L=40), 22310B (L=90), ветка TO A/C и линия 22310A (L=260) к верхнему клапану адсорбера 14950.',
    labelPos: [-0.68, 1.48, -1.04],
    cameraPos: [-1.55, 2.25, -2.45],
    cameraTarget: [-0.68, 1.28, -0.96],
    beginnerTip:
      'Именно от этого тройника уходит тонкая трубка 22310A (L=260) на первый верхний грибок адсорбера 14950.',
  },
  tvv: {
    id: 'tvv',
    name: 'Крепёжный хомут / кронштейн 22472J',
    shortName: 'Хомут 22472J',
    oemCode: '22472J',
    description:
      'Внимание: по каталогу Nissan EPC код 22472J — это НЕ термоклапан, а крепёжный хомут/кронштейн (Clamp / Retainer), фиксирующий жгут и шланги справа у карбюратора возле трубки 22310A (L=40). Настоящий термо-вакуумный клапан (TVV) на схеме GIW стоит отдельно в рубашке охлаждения коллектора.',
    labelPos: [-0.46, 1.38, -0.94],
    cameraPos: [-1.15, 2.1, -2.35],
    cameraTarget: [-0.42, 1.22, -0.88],
    beginnerTip:
      'При сборке убедитесь, что короткая трубка 22310A (L=40) не пережата хомутом 22472J и не трётся о металл.',
  },
  distributor: {
    id: 'distributor',
    name: 'Трамблер (распределитель зажигания)',
    shortName: 'Трамблер',
    description:
      'Установлен на торце ГБЦ со стороны КПП. Важно: на европейских версиях GA16DS с катализатором и ECCS (схема 3) внутри стоит оптический датчик угла коленвала (УОЗ двигает ЭБУ), а на безкатализаторных/ранних версиях встречается вакуумный корректор («таблетка»).',
    labelPos: [1.34, 1.46, 0.08],
    cameraPos: [2.75, 2.05, 1.35],
    cameraTarget: [1.18, 1.2, 0.02],
    beginnerTip:
      'Если на вашем трамблёре есть вакуумная «таблетка» — снимайте и глушите её трубку при проверке УОЗ стробоскопом.',
  },
  booster: {
    id: 'booster',
    name: 'Вакуумный усилитель тормозов (ВУТ)',
    shortName: 'ВУТ тормозов',
    description:
      'Большой чёрный барабан на моторном щите прямо перед водителем (слева по ходу движения / справа, если стоять лицом к капоту). Стоит на ПРОТИВОПОЛОЖНОЙ стороне от адсорбера 14950!',
    labelPos: [1.46, 1.62, -1.78],
    cameraPos: [0.45, 2.35, -0.35],
    cameraTarget: [1.32, 1.26, -1.65],
    beginnerTip:
      'Обратный клапан в шланге ВУТ (Ø 10 мм) должен продуваться строго в одну сторону — от барабана к коллектору.',
  },
  manifold: {
    id: 'manifold',
    name: 'Впускной коллектор',
    shortName: 'Впускной коллектор',
    description:
      'Алюминиевый коллектор с 4 ранерами сзади головки блока (у моторного щита). Источник постоянного разрежения (Manifold Vacuum) для ВУТ, PCV, FICD и адсорбера.',
    labelPos: [0.0, 1.04, -1.04],
    cameraPos: [0.55, 2.1, -2.75],
    cameraTarget: [0.0, 1.06, -0.88],
    beginnerTip:
      'Любой открытый штуцер на впускном коллекторе немедленно вызывает сильный подсос воздуха и плавающие обороты.',
  },
  valvecover: {
    id: 'valvecover',
    name: 'Клапанная крышка GA16DS (DOHC 16V)',
    shortName: 'Клапанная крышка',
    description:
      'Алюминиевая крышка с рёбрами жёсткости, свечными колодцами по центру и маслозаливной горловиной со стороны цепи ГРМ (у аккумулятора).',
    labelPos: [-0.04, 1.56, 0.0],
    cameraPos: [1.4, 2.95, 2.35],
    cameraTarget: [0.0, 1.22, -0.15],
    beginnerTip:
      'Раз в 20–30 тыс. км промывайте клапан PCV — внутри должен свободно греметь шарик.',
  },
  exhaust: {
    id: 'exhaust',
    name: 'Выпускной коллектор (спереди)',
    shortName: 'Выпуск',
    description:
      'Расположен спереди двигателя со стороны радиатора, накрыт термоэкраном. На него заведён забор тёплого воздуха для воздушного фильтра.',
    labelPos: [0.0, 1.02, 0.72],
    cameraPos: [-0.5, 2.05, 2.65],
    cameraTarget: [0.0, 0.88, 0.58],
    beginnerTip:
      'Держите вакуумные шланги подальше от выпускного коллектора, чтобы они не оплавились.',
  },
  eai: {
    id: 'eai',
    name: 'Клапан EAI Cut/V (вторичный воздух)',
    shortName: 'EAI Cut/V',
    description:
      'Упоминается на схеме U223A 0003 как «TO EAI CUT/V» в передней зоне со стороны водителя (над КПП / трамблером). Управляет подачей свежего воздуха в выпускной тракт.',
    labelPos: [2.05, 1.22, 0.52],
    cameraPos: [3.1, 2.05, 1.65],
    cameraTarget: [1.75, 1.02, 0.4],
    beginnerTip:
      'Линия к EAI Cut/V должна быть герметичной, иначе будет подсос воздуха во впуск на оборотах.',
  },
  ac_ficd: {
    id: 'ac_ficd',
    name: 'Клапан A/C / FICD (повышение оборотов)',
    shortName: 'Клапан A/C',
    description:
      'Ответвление «TO A/C» от тройника 14960 со стороны адсорбера. Поддерживает стабильный холостой ход при включении кондиционера.',
    labelPos: [-1.18, 1.54, -1.35],
    cameraPos: [-1.95, 2.35, -2.55],
    cameraTarget: [-1.05, 1.32, -1.28],
    beginnerTip:
      'Если при включении кондиционера падают обороты — проверьте шланг TO A/C и питание на соленоиде.',
  },
};

// Exact 3D port coordinates matching REAL LHD Primera P10 GA16DS bay built in buildGA16DSEngine.ts
export const PORT_ANCHORS: Record<string, PortAnchor> = {
  // === Driver side (+X facing windshield = LEFT on U223A 0003: Boost Sensor, 14958Q, 14956V, EAI Cut/V, Tee) ===
  boost_sensor_in: {
    id: 'boost_sensor_in',
    componentId: 'boost_sensor',
    label: 'Boost Sensor (MAP) · Вход 22320F',
    shortLabel: 'Boost Sensor',
    position: [1.96, 1.36, -0.68],
  },
  damper_out: {
    id: 'damper_out',
    componentId: 'damper_14958',
    label: 'Клапан 14958Q · Выход к Boost Sensor',
    shortLabel: '14958Q вых.',
    position: [1.66, 1.28, -0.78],
  },
  damper_in: {
    id: 'damper_in',
    componentId: 'damper_14958',
    label: 'Клапан 14958Q · Вход от 22310A (L=600)',
    shortLabel: '14958Q вх.',
    position: [1.52, 1.28, -0.78],
  },
  sol_14956_top: {
    id: 'sol_14956_top',
    componentId: 'solenoid_14956',
    label: 'Клапан 14956V · Верхний штуцер',
    shortLabel: '14956V верх',
    position: [0.98, 1.21, -0.96],
  },
  sol_14956_side: {
    id: 'sol_14956_side',
    componentId: 'solenoid_14956',
    label: 'Клапан 14956V · Боковой отвод (22310A L=600)',
    shortLabel: '14956V бок',
    position: [1.06, 1.15, -0.96],
  },
  eai_cut_port: {
    id: 'eai_cut_port',
    componentId: 'eai',
    label: 'Клапан EAI Cut/V (вторичный воздух)',
    shortLabel: 'EAI Cut/V',
    position: [1.92, 1.08, 0.44],
  },
  man_eai_src: {
    id: 'man_eai_src',
    componentId: 'manifold',
    label: 'Коллектор · Штуцер к EAI Cut/V',
    shortLabel: 'Колл. EAI',
    position: [0.88, 1.06, -0.74],
  },
  vc_front_vac_tap: {
    id: 'vc_front_vac_tap',
    componentId: 'valvecover',
    label: 'Переходник у ГБЦ (источник 22310B L=560)',
    shortLabel: 'ГБЦ (В)',
    position: [0.98, 1.22, -0.34],
  },

  // T-fitting 14960 (Boost / 14956V side = LEFT on U223A 0003)
  tee_l_top: {
    id: 'tee_l_top',
    componentId: 'tee_left',
    label: 'Тройник 14960 (Boost) · Верхний отвод',
    shortLabel: 'Тройн.В верх',
    position: [0.98, 1.38, -0.84],
  },
  tee_l_bot: {
    id: 'tee_l_bot',
    componentId: 'tee_left',
    label: 'Тройник 14960 (Boost) · Нижний отвод',
    shortLabel: 'Тройн.В низ',
    position: [0.98, 1.31, -0.84],
  },
  tee_l_right: {
    id: 'tee_l_right',
    componentId: 'tee_left',
    label: 'Тройник 14960 (Boost) · Отвод к карбюратору',
    shortLabel: 'Тройн.В карб',
    position: [0.92, 1.35, -0.84],
  },

  // EGR & BPT cluster (driver side of manifold, next to 14956V)
  egr_top: {
    id: 'egr_top',
    componentId: 'egr',
    label: 'Клапан EGR · Верхний штуцер грибка',
    shortLabel: 'EGR верх',
    position: [0.68, 1.28, -1.04],
  },
  egr_bpt_in: {
    id: 'egr_bpt_in',
    componentId: 'egr',
    label: 'Клапан BPT · Управляющий штуцер',
    shortLabel: 'BPT',
    position: [0.76, 1.12, -0.90],
  },

  // Carburetor ports
  carb_egr_port: {
    id: 'carb_egr_port',
    componentId: 'carburetor',
    label: 'Карбюратор · Порт B (EGR / ветка 14956V)',
    shortLabel: 'Карб B',
    position: [0.28, 1.28, -0.86],
  },
  carb_left_mid: {
    id: 'carb_left_mid',
    componentId: 'carburetor',
    label: 'Карбюратор · Средний порт (к BPT)',
    shortLabel: 'Карб BPT',
    position: [0.28, 1.36, -0.74],
  },
  carb_dist_port: {
    id: 'carb_dist_port',
    componentId: 'carburetor',
    label: 'Карбюратор · Порт A (на трамблер)',
    shortLabel: 'Карб A',
    position: [0.28, 1.26, -0.60],
  },
  carb_front_choke: {
    id: 'carb_front_choke',
    componentId: 'carburetor',
    label: 'Карбюратор · Мембрана/привод (L=180)',
    shortLabel: 'Карб L=180',
    position: [0.14, 1.44, -0.92],
  },
  carb_rear_low: {
    id: 'carb_rear_low',
    componentId: 'carburetor',
    label: 'Карбюратор · Нижний штуцер (L=370)',
    shortLabel: 'Карб низ',
    position: [0.06, 1.24, -0.96],
  },
  carb_top_arc: {
    id: 'carb_top_arc',
    componentId: 'carburetor',
    label: 'Карбюратор · Верхний порт (22310B L=240)',
    shortLabel: 'Карб верх',
    position: [-0.16, 1.46, -0.80],
  },
  carb_tvv_port: {
    id: 'carb_tvv_port',
    componentId: 'tvv',
    label: 'Карбюратор · Правый верхний штуцер (у хомута 22472J)',
    shortLabel: 'У 22472J',
    position: [-0.42, 1.28, -0.92],
  },
  carb_vent_port: {
    id: 'carb_vent_port',
    componentId: 'carburetor',
    label: 'Карбюратор · Вентиляция поплавковой камеры (EVAP)',
    shortLabel: 'Карб EVAP',
    position: [-0.26, 1.38, -0.96],
  },

  // Manifold ports
  man_right_purge: {
    id: 'man_right_purge',
    componentId: 'manifold',
    label: 'Коллектор · Штуцер управления 22310B (L=410)',
    shortLabel: 'Колл. EVAP',
    position: [-0.48, 1.06, -1.04],
  },
  man_right_tee_src: {
    id: 'man_right_tee_src',
    componentId: 'manifold',
    label: 'Коллектор · Штуцер к тройнику адсорбера (L=90)',
    shortLabel: 'Колл. А',
    position: [-0.56, 1.16, -0.96],
  },
  man_lower_front: {
    id: 'man_lower_front',
    componentId: 'manifold',
    label: 'Коллектор · Нижний штуцер (L=370)',
    shortLabel: 'Колл. низ',
    position: [-0.34, 1.08, -1.02],
  },
  man_pcv: {
    id: 'man_pcv',
    componentId: 'manifold',
    label: 'Коллектор · Штуцер PCV (8 мм)',
    shortLabel: 'Колл. PCV',
    position: [0.22, 1.06, -1.02],
  },
  vc_pcv: {
    id: 'vc_pcv',
    componentId: 'valvecover',
    label: 'Клапанная крышка · Клапан PCV',
    shortLabel: 'Клапан PCV',
    position: [0.22, 1.44, -0.34],
  },
  man_booster: {
    id: 'man_booster',
    componentId: 'manifold',
    label: 'Коллектор · Большой штуцер ВУТ (10 мм)',
    shortLabel: 'Колл. ВУТ',
    position: [0.42, 1.08, -1.08],
  },
  booster_check: {
    id: 'booster_check',
    componentId: 'booster',
    label: 'ВУТ · Обратный клапан (10 мм)',
    shortLabel: 'Клапан ВУТ',
    position: [1.18, 1.38, -1.52],
  },

  // T-fitting 14960 (Canister / A/C side = RIGHT on U223A 0003, LEFT facing hood)
  tee_r_left: {
    id: 'tee_r_left',
    componentId: 'tee_right',
    label: 'Тройник 14960 (Адс.) · К карб. (22310A L=40)',
    shortLabel: 'Тройн.А карб',
    position: [-0.62, 1.34, -1.04],
  },
  tee_r_bot: {
    id: 'tee_r_bot',
    componentId: 'tee_right',
    label: 'Тройник 14960 (Адс.) · К коллектору (L=90)',
    shortLabel: 'Тройн.А низ',
    position: [-0.68, 1.28, -1.04],
  },
  tee_r_ac: {
    id: 'tee_r_ac',
    componentId: 'tee_right',
    label: 'Тройник 14960 (Адс.) · Ветка TO A/C',
    shortLabel: 'Тройн.А A/C',
    position: [-0.71, 1.34, -1.10],
  },
  tee_r_can: {
    id: 'tee_r_can',
    componentId: 'tee_right',
    label: 'Тройник 14960 (Адс.) · К адсорберу (L=260)',
    shortLabel: 'Тройн.А адс.',
    position: [-0.74, 1.34, -1.04],
  },

  ac_ficd_port: {
    id: 'ac_ficd_port',
    componentId: 'ac_ficd',
    label: 'Клапан A/C / FICD (на моторном щите)',
    shortLabel: 'Клапан A/C',
    position: [-1.08, 1.40, -1.42],
  },

  // === Charcoal Canister 14950 (REAL LHD: passenger rear corner = -X, -Z) — EXACTLY 4 HOSES ===
  can_p1_top: {
    id: 'can_p1_top',
    componentId: 'canister',
    label: 'Адсорбер 14950 · Грибок 1 (верх, 22310A L=260)',
    shortLabel: '14950 #1',
    position: [-1.80, 1.34, -1.02],
  },
  can_p2_mid: {
    id: 'can_p2_mid',
    componentId: 'canister',
    label: 'Адсорбер 14950 · Продувка (средн., 22320N L=400)',
    shortLabel: '14950 #2',
    position: [-1.80, 1.24, -0.94],
  },
  can_p3_vent: {
    id: 'can_p3_vent',
    componentId: 'canister',
    label: 'Адсорбер 14950 · Грибок 2 (22320M / 14912M)',
    shortLabel: '14950 #3',
    position: [-1.90, 1.30, -0.84],
  },
  can_p4_sig: {
    id: 'can_p4_sig',
    componentId: 'canister',
    label: 'Адсорбер 14950 · Нижн. сигнал (22310B L=410)',
    shortLabel: '14950 #4',
    position: [-1.90, 1.16, -0.80],
  },

  // Distributor vacuum advance diaphragm (gearbox side = +X)
  dist_vac: {
    id: 'dist_vac',
    componentId: 'distributor',
    label: 'Трамблер · Вакуумный корректор («таблетка»)',
    shortLabel: 'Трамблер',
    position: [1.28, 1.20, 0.22],
  },

  // === Additional cross-referenced anchors from GIW & ECCS+EGR diagrams ===
  airfilter_zl: {
    id: 'airfilter_zl',
    componentId: 'airfilter',
    label: 'Фильтр · Термоклапан и привод заслонки «зима/лето»',
    shortLabel: 'Зима/лето',
    position: [0.35, 1.82, -0.45],
  },
  airfilter_comp: {
    id: 'airfilter_comp',
    componentId: 'airfilter',
    label: 'Фильтр · Компенсатор холостого хода',
    shortLabel: 'Комп. ХХ',
    position: [-0.25, 1.82, -0.45],
  },
  can_tank_in: {
    id: 'can_tank_in',
    componentId: 'canister',
    label: 'Адсорбер 14950 · Центральный ввод из бензобака',
    shortLabel: 'Из бака',
    position: [-1.85, 1.10, -0.92],
  },
  aiv_valve: {
    id: 'aiv_valve',
    componentId: 'eai',
    label: 'Клапан A.I.V. (впуск воздуха в выпускной коллектор)',
    shortLabel: 'A.I.V.',
    position: [1.92, 1.14, 0.56],
  },
  tvv_coolant: {
    id: 'tvv_coolant',
    componentId: 'tvv',
    label: 'Термо-вакуумный клапан в рубашке ОЖ (TVV)',
    shortLabel: 'TVV ОЖ',
    position: [-0.46, 1.18, -0.84],
  },
};
