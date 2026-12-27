import React, { lazy, Suspense, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Layers,
  ShieldOff,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { GLOSSARY, SPEC_GROUPS } from '../data/ga16dsData';

const CarbExplodedView = lazy(() =>
  import('./CarbExplodedView').then((m) => ({ default: m.CarbExplodedView })),
);

type SpecsTab = 'specs' | 'teardown' | 'maintenance' | 'delete_eco' | 'hose_guide' | 'upgrades' | 'glossary';

const EXTRA_CARB_ROWS = [
  {
    label: 'Зазор дроссельной заслонки (2-я ступень)',
    value: '0.63 ± 0.07 мм',
    note: 'Регулируется на снятом карбюраторе (рычаг на 2-й ступени кулачка)',
  },
  {
    label: 'Быстрый холостой ход (МКПП / АКПП)',
    value: '2100 / 2400 ± 200 об/мин',
    note: 'Прогретый мотор, рычаг на 2-й ступени ступенчатого кулачка',
  },
  {
    label: 'Зазор воздушной заслонки (> 20–31 °C)',
    value: '2.42 ± 0.32 мм',
    note: 'Регулируется подгибанием язычка штока вакуумной диафрагмы',
  },
  {
    label: 'Зазор воздушной заслонки (< 0–14 °C)',
    value: '1.44 ± 0.13 мм',
    note: 'Зимний пусковой зазор при закрытом термоклапане',
  },
  {
    label: 'Сухая высота поплавка (ориентир)',
    value: '11–13 мм (перевёрнутая крышка)',
    note: 'Главный критерий — уровень строго по середине смотрового окошка',
  },
  {
    label: 'Винт качества (базовая установка)',
    value: '2 – 2.5 оборота от упора',
    note: 'Расположен с тыльной стороны, часто закрыт пломбой; тянуть аккуратно',
  },
];

const HITACHI_QUIRKS = [
  {
    title: 'Полуэлектронная обратная связь (ECCS + лямбда)',
    body: 'В отличие от простого «Солекса», на GA16DS смесью помогает управлять ЭБУ по сигналам лямбда-зонда, датчика температуры ОЖ и Boost Sensor (14958Q). Если лямбда «зависла» или сопливит вакуум — винт качества почти не реагирует, смесь переливает, а свечи чернеют.',
  },
  {
    title: 'Вакуумный привод второй камеры',
    body: 'Вторая камера открывается не тросиком, а вакуумной диафрагмой под нагрузкой. После мойки её заслонку нередко подклинивает приоткрытой — тогда на холодную обороты взлетают до 3000–4000 об/мин и резко растёт расход.',
  },
  {
    title: 'Жиклёры и игольчатый клапан',
    body: 'Жиклёры первичной и вторичной камер запрессованы или имеют заводскую калибровку — не меняйте их на случайные и не путайте местами при сборке. Если уровень в окошке ползёт вверх и мотор «богатит» — проверьте конус игольчатого клапана поплавка.',
  },
  {
    title: 'Электромагнитные клапаны (отсечка + обогащение)',
    body: 'На корпусе Hitachi стоят электроклапан ХХ (отсечка при выключении зажигания от «дизелинга») и клапан коррекции смеси. Проверяйте их питание 12 В (щелчок) и целостность проводки прежде, чем лезть в регулировочные винты.',
  },
];

const MAINTENANCE_GUIDES = [
  {
    title: '1. Подушка (теплоизолятор) под карбюратором',
    tag: 'Частая причина проблем',
    steps: [
      'От времени толстая резино-текстолитовая проставка между Hitachi и коллектором трескается от перегрева.',
      'Симптомы: плавают обороты ХХ, бедная смесь, мотор реагирует на покачивание карбюратора рукой.',
      'Проверка на заведённом авто: аккуратно брызните карбклинером или WD-40 по стыку основания. Если обороты изменились — подсос воздуха, меняйте подушку.',
      'При затяжке гаек тяните равномерно крест-накрест без фанатизма, чтобы не повело фланцы.',
    ],
  },
  {
    title: '2. Чистка жиклёров, иглы и сетчатого фильтра',
    tag: 'Плановое ТО',
    steps: [
      'Под штуцером входа топлива в карбюратор стоит крошечная сеточка — она часто забивается ржавчиной из бака и душит мотор на верхах.',
      'Проверьте игольчатый клапан поплавка: изношенный конус пропускает бензин, из-за чего уровень постоянно выше середины окошка.',
      'ВАЖНО: замачивайте в карбклинере ТОЛЬКО металлические части. Никогда не опускайте резиновые мембраны, пластик, биметаллический узел подсоса и демпферы!',
      'Продувайте эмульсионные каналы и воздушные жиклёры сжатым воздухом; не путайте жиклёры 1-й и 2-й камер.',
    ],
  },
  {
    title: '3. Электроклапан ХХ / отсечки топлива',
    tag: 'Электрика карбюратора',
    steps: [
      'Клапан перекрывает топливо при выключении зажигания (убирает «дизелинг» после остановки).',
      'Проверка: включите зажигание (или подайте 12 В напрямую) — должен быть чёткий металлический щелчок.',
      'Если щелчка нет — проверьте проводку/предохранитель или снимите клапан, промойте иглу и канал жиклёра от смолистых отложений.',
    ],
  },
  {
    title: '4. Пусковое устройство (автомат прогрева)',
    tag: 'Холодный пуск',
    steps: [
      'Проверьте вакуумную диафрагму пуска: потяните воздух чистой трубочкой — шток должен втянуться и держать вакуум, иначе мембрана порвана.',
      'Убедитесь, что биметаллическая спираль подогревается и воздушная заслонка ПОЛНОСТЬЮ открывается после прогрева (иначе перелив и чёрный дым).',
      'При заклинивании заслонки промойте оси тяг очистителем и проверьте совпадение меток крышки автоподсоса.',
    ],
  },
  {
    title: '5. Настройка холостого хода (качество и количество)',
    tag: 'Базовая регулировка',
    steps: [
      'СНАЧАЛА устраните все подсосы воздуха (вакуумные шланги, подушка карбюратора, тройники 14960) и проверьте уровень в окошке.',
      'Прогрейте мотор, выключите фары, печку и обогревы. Подержите 3000 об/мин около 30 секунд для очистки коллектора.',
      'Винтом количества выставите 750 ± 50 об/мин (МКПП) или 850 ± 50 (АКПП).',
      'Винтом качества плавно найдите максимум самых ровных оборотов (или CO 1.5 ± 0.5 %), затем подправьте винтом количества. Если винт не реагирует — ищите подсос, мёртвую лямбду или засор канала ХХ.',
    ],
  },
  {
    title: '6. Выставление базового УОЗ и проверка лямбды',
    tag: 'Обязательно после ремонта',
    steps: [
      'Снимите вакуумную трубку с корректора трамблёра и обязательно ЗАГЛУШИТЕ её болтиком.',
      'Стробоскопом выставьте 12° ± 2° до ВМТ (сверьте с подкапотной наклейкой — на части EU версий бывает 10°±2° или 0°±2° для кат.).',
      'Затяните трамблёр и верните трубку на место.',
      'При повышенном расходе проверьте лямбда-зонд мультиметром/осциллографом — универсальный аналог Bosch часто возвращает нормальную смесь.',
    ],
  },
];

const ECO_MATRIX = {
  safeToDelete: [
    {
      name: 'EGR + клапан BPT (H7, H8)',
      detail: 'Меньше сажи и горячих газов во впуске, исчезает риск зависания клапана. Нужна глухая стальная пластина 1.5–2 мм и заглушка вакуума.',
    },
    {
      name: 'Адсорбер паров 14950 / EVAP (H15–H18)',
      detail: 'Можно убрать лишние трубки при сгнившем фильтре, НО нельзя глушить трубку из бака — обязателен сапун с фильтром!',
    },
    {
      name: 'EAI (подача вторичного воздуха, H3)',
      detail: 'Используется только для дожига на холодную. Снимается с глушением портов на выпуске и вакуумного штуцера.',
    },
    {
      name: 'Ответвление TO A/C (H14)',
      detail: 'Только если в машине нет кондиционера! Должно быть плотно закрыто качественным резиновым колпачком.',
    },
  ],
  neverPlug: [
    {
      name: 'Boost Sensor + демпфер 14958Q (H1, H2)',
      detail: 'Датчик нагрузки для ЭБУ! Без него — перелив топлива, тупой разгон и плавающие обороты.',
    },
    {
      name: 'Вакуум-корректор трамблёра (УОЗ)',
      detail: 'Без него пропадает опережение зажигания под нагрузкой: падает тяга и растёт расход.',
    },
    {
      name: 'Вентиляция картера PCV',
      detail: 'Если заглушить — выдавит сальники и прокладки избыточным давлением картерных газов.',
    },
    {
      name: 'Шланг вакуумного усилителя тормозов (ВУТ)',
      detail: 'Педаль тормоза станет «каменной» — прямая угроза безопасности! Проверять первым делом.',
    },
  ],
};

const DELETE_GUIDES = [
  {
    title: 'Как ПРАВИЛЬНО заглушить EGR на GA16DS',
    badge: 'Пошагово',
    steps: [
      'Вырежьте глухую прокладку из жаропрочной стали/нержавейки толщиной 1.5–2 мм строго по форме штатной прокладки EGR.',
      'НЕ используйте жесть от консервных банок (прогорит за пару месяцев!) и не ограничивайтесь одним болтиком в шланге.',
      'Установите пластину между трубкой от выпускного коллектора и клапаном EGR (или прямо под корпус клапана) с герметичной затяжкой.',
      'Снимите управляющий вакуумный шланг (H7 / H8), а освободившийся штуцер на карбюраторе/коллекторе плотно заглушите резиновым колпачком со стяжкой.',
      'Плюсы: чистый впускной коллектор, ровнее ХХ (клапан не зависнет открытым), чуть живее отклик на низах.',
      'Нюансы: выше выбросы NOx (для ТО); на версиях с датчиком потока газов ЭБУ может зафиксировать ошибку, но на чистом карбюраторе GA16DS «Check» обычно не горит.',
    ],
  },
  {
    title: 'Как убрать адсорбер (14950 / EVAP) без вреда для бака',
    badge: 'Важно про сапун!',
    steps: [
      'ГЛАВНОЕ ПРАВИЛО: никогда не глушите наглухо металлическую трубку паров, приходящую от бензобака! Иначе бак либо «схлопнется» вакуумом (перестанет поступать бензин), либо раздуется от жары.',
      'Правильный вывод вентиляции: на трубку от бака наденьте бензостойкий шланг (МБС), выведите выше в полость крыла и поставьте на конец маленький универсальный топливный или мини-сапунный фильтр (или обратный клапан от опрокидывания), закрепите стяжкой.',
      'На карбюраторе и правом тройнике 14960 плотно заглушите все 3 оставшиеся линии: H15 (22310A L=260), H16 (22320N L=400) и H18 (22310B L=410).',
      'Поплавковую камеру (H17 — 22320M / 14912M) нельзя глушить наглухо: если убираете адсорбер, вентиляция камеры должна дышать чистым воздухом (в корпус воздушного фильтра или через микрофильтр), иначе на жаре закипит бензин.',
      'Честный минус: без угольного фильтра летом при полном баке в гараже возможен лёгкий запах бензина.',
    ],
  },
  {
    title: 'Как убрать систему EAI (вторичный воздух)',
    badge: 'Упрощение подкапотки',
    steps: [
      'Система подаёт воздух в выпуск для дожига топлива на холодную и на динамику не влияет.',
      'Открутите подводящие трубки/клапаны EAI от выпускного коллектора и вверните подходящие металлические заглушки-болты (или поставьте глухую пластину).',
      'Управляющую вакуумную линию (H3 — TO EAI CUT/V) снимите, а её штуцер на источнике вакуума герметично заглушите.',
      'После любых заглушек обязательно проверьте все колпачки очистителем карбюратора на ХХ (обороты не должны меняться) и при необходимости чуть подправьте винт количества/качества.',
    ],
  },
];

const HOSE_BEAUTY_STEPS = [
  {
    step: '1. Что купить (без переплаты и сюрпризов)',
    points: [
      'Тонкие вакуумные линии: толстостенный силикон Ø4 мм (внутренний) — стенка от 2–2.5 мм, чтобы не сплющивался вакуумом. Избегайте самого дешёвого мягкого силикона — он заламывается и дубеет.',
      'Пары топлива / адсорбер (если оставляете): ТОЛЬКО маслобензостойкий шланг (МБС) Ø6 мм — обычный силикон от бензиновых паров разбухает.',
      'PCV (вентиляция картера): МБС Ø8 мм; ВУТ (тормоза): армированный вакуумный Ø10 мм.',
      'Тройники 14960: замените старый хрупкий пластик на латунные тройники — не трескаются от нагрева и отлично смотрятся.',
    ],
  },
  {
    step: '2. Хомуты: почему пружинные лучше червячных',
    points: [
      'Самозажимные пружинные хомуты равномерно сжимают шланг по кругу и «дышат» вместе с силиконом при нагреве/охлаждении.',
      'Червячные винтовые хомуты на тонком силиконе часто перерезают край и со временем ослабевают.',
      'Ставьте хомут строго по центру «ерша» штуцера — не на самый край.',
    ],
  },
  {
    step: '3. Ровная и красивая укладка («wire tuck» по-простому)',
    points: [
      'Не тяните шланги «в струнку» наискосок над двигателем — ведите параллельно штатным жгутам и крышке ГБЦ.',
      'Используйте плавные радиусы без заломов (для резких углов — латунные или нейлоновые уголки 90°).',
      'Держите линии подальше от горячего выпускного коллектора или наденьте терморукав.',
      'Если 2–3 шланга идут рядом — соберите их в аккуратную «косу» клипсами-гребёнками, чёрной оплёткой («змейкой») или клеевой термоусадкой с интервалом 10–15 см.',
    ],
  },
  {
    step: '4. Удобная маркировка и финал',
    points: [
      'Режьте силикон строго под 90° новым канцелярским лезвием (тупые ножницы дают косой срез и подсос).',
      'Перед надеванием на латунь можно смочить край каплей воды — НИКОГДА не мажьте маслом.',
      'Поставьте на концах короткие колечки цветной термоусадки или бирки (H1, H2, УОЗ, EGR) — через год в гараже скажете себе спасибо.',
      'Один сдержанный цвет (чёрный матовый или тёмно-синий + латунные тройники) выглядит намного аккуратнее и «заводскее», чем радуга из разноцветных трубок.',
    ],
  },
];

const UPGRADE_CARDS = [
  {
    title: 'Полная замена вакуумных трубок на силикон + латунь',
    cost: 'Низкий бюджет',
    difficulty: 'Легко (1–2 часа)',
    verdict: 'Обязательно сделать первым',
    details:
      '90% проблем GA16DS («плавает ХХ», «не едет», «жрёт бензин») решаются заменой всех старых задубевших шлангов на силикон Ø4 мм, МБС Ø6 мм на адсорбер, Ø8 мм на PCV, армированный Ø10 мм на ВУТ и заменой хрупких тройников 14960 на латунные.',
  },
  {
    title: 'Замена катализатора на пламегаситель / ревизия выпуска',
    cost: 'Низкий–средний',
    difficulty: 'Средне',
    verdict: 'Заметно освежает отклик',
    details:
      'На машине 1993 года соты катализатора часто оплавлены или забиты. Замена на качественный пламегаситель и проверка чугунного выпускного коллектора на трещины (типичная болезнь GA16) улучшают тягу с низов и убирают запах выхлопа под капотом.',
  },
  {
    title: 'Установка универсального лямбда-зонда Bosch',
    cost: 'Низкий бюджет',
    difficulty: 'Легко',
    verdict: 'Часто лечит расход',
    details:
      'На полуэлектронных GA16DS с ECCS умирающий кислородный датчик заставляет ЭБУ постоянно переливать топливо. Замена на рабочий аналог Bosch возвращает стабильный холостой ход и нормальный расход.',
  },
  {
    title: 'Установка карбюратора «Солекс» (21053 / 21073 / 21083)',
    cost: 'Средний бюджет',
    difficulty: 'Сложно (нужен опыт)',
    verdict: 'Самая популярная замена Hitachi',
    details:
      'Когда родной полуэлектронный Hitachi сильно изношен, владельцы Primera-club ставят ДААЗ «Солекс» через переходную плиту. Лучше брать 21053 (23×24 мм) или 21073 («Нива» 1.7 л), т.к. стандартному 21083 (21×23 мм) не хватает воздуха на верхах 16-клапанного GA16DS. Ставят носик ускорительного насоса от «Нивы», ручной подсос на тросике и подбирают жиклёр ЭМР (~60). Зажигание оставляют от родного трамблёра/коммутатора.',
  },
  {
    title: 'Weber / Dellorto vs свап инжектора (GA16DE / SR20DE)',
    cost: 'Высокий бюджет',
    difficulty: 'Очень сложно',
    verdict: 'Рациональнее сразу свап на DE',
    details:
      'Установка спортивных карбюраторов Weber и заказных распредвалов для гражданской Primera P10 обходится очень дорого при небольшом приросте. Если хочется серьёзной надёжности и мощности, выгоднее сделать свап на инжекторный GA16DE (102 л.с.) или SR20DE.',
  },
];

const SOLEX_COMPARISON = [
  { model: 'Солекс 21083 (1.5 л)', diffusers: '21 × 23 мм', cam1: 'ГТЖ 95 / ВЖ 155', cam2: 'ГТЖ 97.5 / ВЖ 125', note: 'Едет экономно, но на верхах 16V часто душит' },
  { model: 'Солекс 21053 (1.5–1.6)', diffusers: '23 × 24 мм', cam1: '107.5 / 140', cam2: '110 / 165', note: 'Один из лучших вариантов под объём 1.6 л' },
  { model: 'Солекс 21073 (Нива 1.7)', diffusers: '24 × 24 мм', cam1: 'ГТЖ 107.5 / ВЖ 150', cam2: 'ГТЖ 117.5 / ВЖ 135', note: 'Хороший запас по верхам, требуется тонкий подбор ЭМР' },
];

export const SpecsView: React.FC = () => {
  const [subTab, setSubTab] = useState<SpecsTab>('specs');

  return (
    <div className="panel-scroll h-full overflow-y-auto bg-[#F5F6F8] p-4 lg:p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Clean header + sub-tabs */}
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#14181F]">
              Карбюратор Hitachi GA16DS: настройка, экология и тюнинг
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Заводские зазоры, правильное глушение EGR, удаление адсорбера, красивая укладка шлангов и проверенные доработки для Primera P10 (1993).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'specs', label: 'Настройки', icon: SlidersHorizontal },
                { id: 'teardown', label: 'Разборка и схема', icon: Layers },
                { id: 'maintenance', label: 'Обслуживание', icon: Wrench },
                { id: 'delete_eco', label: 'EGR и эко', icon: ShieldOff },
                { id: 'hose_guide', label: 'Шланги красиво', icon: Sparkles },
                { id: 'upgrades', label: 'Тюнинг', icon: CheckCircle2 },
                { id: 'glossary', label: 'Словарь', icon: BookOpen },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#14181F] text-white'
                      : 'border border-[#DCE1E8] bg-white text-[#4B5563] hover:text-[#14181F]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* SUB-TAB 1: Factory Specifications + Hitachi peculiarities */}
        {subTab === 'specs' && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm md:col-span-2">
              <div className="mb-3 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#14181F]">
                  Зазоры и регулировки карбюратора Hitachi (DCZ306 / DCH-306)
                </h3>
              </div>
              <div className="divide-y divide-[#EEF1F5]">
                {EXTRA_CARB_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-sm font-medium text-[#14181F]">{row.label}</div>
                      <div className="text-xs text-[#64748B]">{row.note}</div>
                    </div>
                    <div className="tabular-nums font-mono text-sm font-bold text-[#1D4ED8] sm:text-right">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {SPEC_GROUPS.map((group) => (
              <div key={group.id} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-bold text-[#14181F]">{group.title}</h3>
                <div className="divide-y divide-[#EEF1F5]">
                  {group.rows.map((row) => (
                    <div key={row.label} className="flex items-start justify-between gap-3 py-2.5">
                      <div>
                        <div className="text-sm font-medium text-[#14181F]">{row.label}</div>
                        {row.note && <div className="text-xs text-[#64748B]">{row.note}</div>}
                      </div>
                      <div className="tabular-nums shrink-0 font-mono text-xs font-bold text-[#14181F]">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Quirks of semi-electronic Hitachi */}
            <div className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm md:col-span-2">
              <h3 className="mb-3 text-sm font-bold text-[#14181F]">
                Особенности полуэлектронного Hitachi на GA16DS (важно знать)
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {HITACHI_QUIRKS.map((q) => (
                  <div key={q.title} className="rounded-lg border border-[#E8ECF2] bg-[#F8FAFC] p-3">
                    <div className="text-xs font-bold text-[#14181F]">{q.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{q.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: Exploded-view diagram & teardown guide */}
        {subTab === 'teardown' && (
          <Suspense fallback={<div className="rounded-xl border border-[#DCE1E8] bg-white p-6 text-center text-xs font-semibold text-[#64748B]">Загрузка схемы…</div>}>
            <CarbExplodedView />
          </Suspense>
        )}

        {/* SUB-TAB 3: Step-by-step Maintenance */}
        {subTab === 'maintenance' && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FEFCE8] p-3.5 text-sm text-[#713F12]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04]" />
              <span>
                <strong>Золотое правило Hitachi GA16DS:</strong> никогда не крутите винты качества/количества, пока не замените треснувшие вакуумные трубки и не проверите подушку под карбюратором на подсос воздуха!
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {MAINTENANCE_GUIDES.map((g) => (
                <div key={g.title} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#2563EB]">
                    {g.tag}
                  </div>
                  <h3 className="mb-3 text-sm font-bold text-[#14181F]">{g.title}</h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#374151]">
                    {g.steps.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUB-TAB 3: Safe removal of EGR, Charcoal Canister & EAI */}
        {subTab === 'delete_eco' && (
          <div className="space-y-4">
            {/* Safe vs Never-Plug matrix */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#166534]">
                  <CheckCircle2 className="h-4 w-4" />
                  Можно убрать / упростить без вреда
                </div>
                <ul className="space-y-2.5 text-xs leading-relaxed text-[#14532D]">
                  {ECO_MATRIX.safeToDelete.map((item) => (
                    <li key={item.name} className="rounded-lg border border-[#DCFCE7] bg-white/80 p-2.5">
                      <div className="font-bold text-[#166534]">{item.name}</div>
                      <div className="mt-0.5 text-[#374151]">{item.detail}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#991B1B]">
                  <XCircle className="h-4 w-4" />
                  НЕЛЬЗЯ глушить ни в коем случае
                </div>
                <ul className="space-y-2.5 text-xs leading-relaxed text-[#7F1D1D]">
                  {ECO_MATRIX.neverPlug.map((item) => (
                    <li key={item.name} className="rounded-lg border border-[#FEE2E2] bg-white/80 p-2.5">
                      <div className="font-bold text-[#991B1B]">{item.name}</div>
                      <div className="mt-0.5 text-[#374151]">{item.detail}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Detailed step-by-step delete cards */}
            <div className="space-y-4">
              {DELETE_GUIDES.map((g) => (
                <div key={g.title} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#059669]">
                    {g.badge}
                  </div>
                  <h3 className="mb-3 text-sm font-bold text-[#14181F]">{g.title}</h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#374151]">
                    {g.steps.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUB-TAB 4: Clean & Reliable Vacuum Hose Dressing */}
        {subTab === 'hose_guide' && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-sm text-[#1E3A8A]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>
                <strong>Правило чистой подкапотки:</strong> меняйте шланги по одному (снял старый → отрезал новый такой же длины → поставил с пружинным хомутом). Так вы гарантированно ничего не перепутаете и уложите всё ровно.
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {HOSE_BEAUTY_STEPS.map((sec) => (
                <div key={sec.step} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold text-[#14181F]">{sec.step}</h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#374151]">
                    {sec.points.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
              <h3 className="mb-2 text-sm font-bold text-[#14181F]">
                Мини-список покупок для красивой ревизии вакуума
              </h3>
              <div className="grid gap-2 text-xs text-[#374151] sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                  <div className="font-mono font-bold text-[#14181F]">Силикон Ø4 мм</div>
                  <div className="mt-0.5 text-[#64748B]">3.5–4 м (стенка 2–2.5 мм)</div>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                  <div className="font-mono font-bold text-[#14181F]">МБС Ø6 / Ø8 мм</div>
                  <div className="mt-0.5 text-[#64748B]">1.5 м Ø6 + 0.5 м Ø8 (PCV)</div>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                  <div className="font-mono font-bold text-[#14181F]">Латунные тройники</div>
                  <div className="mt-0.5 text-[#64748B]">2–3 шт. Ø4 мм (вместо 14960)</div>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                  <div className="font-mono font-bold text-[#14181F]">Пружинные хомуты</div>
                  <div className="mt-0.5 text-[#64748B]">30–40 шт. + колпачки Ø4/Ø6</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 5: Upgrades & Solex Comparison */}
        {subTab === 'upgrades' && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {UPGRADE_CARDS.map((u) => (
                <div key={u.title} className="flex flex-col rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B]">
                    <span>{u.cost} · {u.difficulty}</span>
                    <span className="text-[#059669]">{u.verdict}</span>
                  </div>
                  <h3 className="mb-2 text-sm font-bold text-[#14181F]">{u.title}</h3>
                  <p className="text-xs leading-relaxed text-[#374151]">{u.details}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
              <h3 className="mb-1 text-sm font-bold text-[#14181F]">
                Сравнение базовых жиклёров «Солекс» при замене Hitachi (опыт Primera-club)
              </h3>
              <p className="mb-3 text-xs text-[#64748B]">
                Указаны заводские номиналы доноров; окончательный подбор жиклёров и ЭМР под GA16DS делают по цвету свечей и отсутствию провалов.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] text-[#64748B]">
                      <th className="py-2 pr-3 font-semibold">Модель карбюратора</th>
                      <th className="py-2 pr-3 font-semibold">Диффузоры</th>
                      <th className="py-2 pr-3 font-semibold">1-я камера</th>
                      <th className="py-2 pr-3 font-semibold">2-я камера</th>
                      <th className="py-2 font-semibold">Практика на GA16DS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1F5] text-[#14181F]">
                    {SOLEX_COMPARISON.map((row) => (
                      <tr key={row.model}>
                        <td className="py-2.5 pr-3 font-semibold">{row.model}</td>
                        <td className="tabular-nums py-2.5 pr-3 font-mono">{row.diffusers}</td>
                        <td className="tabular-nums py-2.5 pr-3 font-mono">{row.cam1}</td>
                        <td className="tabular-nums py-2.5 pr-3 font-mono">{row.cam2}</td>
                        <td className="py-2.5 text-[#4B5563]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 6: Glossary */}
        {subTab === 'glossary' && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GLOSSARY.map((item) => (
              <div key={item.term} className="rounded-xl border border-[#DCE1E8] bg-white p-4 shadow-sm">
                <div className="font-mono text-sm font-bold text-[#1D4ED8]">{item.term}</div>
                <div className="mt-0.5 text-xs font-semibold text-[#14181F]">{item.full}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{item.explain}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
