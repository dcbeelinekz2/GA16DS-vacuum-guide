import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { GLOSSARY, SPEC_GROUPS } from '../data/ga16dsData';

type SpecsTab = 'specs' | 'maintenance' | 'upgrades' | 'glossary';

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
    note: 'Часто закрыт заводской заглушкой (пломбой); тянуть не до упора со всей силы',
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
    title: '2. Чистка жиклёров и сетчатого фильтра',
    tag: 'Плановое ТО',
    steps: [
      'Под штуцером входа топлива в карбюратор стоит крошечная сеточка — она часто забивается ржавчиной из бака и душит мотор на верхах.',
      'Разбирайте аккуратно и записывайте/фотографируйте маркировку жиклёров — на Hitachi они откалиброваны под конкретный рынок.',
      'ВАЖНО: замачивайте в карбклинере ТОЛЬКО металлические части. Никогда не опускайте резиновые мембраны, пластик, биметаллический узел подсоса и демпферы!',
      'Продувайте все эмульсионные каналы и воздушные жиклёры сжатым воздухом; слабо затянутый топливный жиклёр даёт сильный перелив и чёрные свечи.',
    ],
  },
  {
    title: '3. Электромагнитный клапан ХХ / отсечки топлива',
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
      'Осмотрите корпус с биметаллической спиралью и убедитесь, что к нему исправно подаётся подогрев (питание / антифриз по модификации).',
      'При заклинивании заслонки на холодную промойте оси тяг очистителем и проверьте метки положения крышки автоподсоса.',
    ],
  },
  {
    title: '5. Настройка холостого хода (качество и количество)',
    tag: 'Базовая регулировка',
    steps: [
      'СНАЧАЛА устраните все подсосы воздуха (вакуумные шланги, подушка карбюратора, тройники 14960) и проверьте уровень в окошке.',
      'Прогрейте мотор до рабочей температуры, выключите фары, печку и обогревы. Подержите 3000 об/мин около 30 секунд для очистки коллектора.',
      'Винтом количества выставите 750 ± 50 об/мин (МКПП) или 850 ± 50 (АКПП).',
      'Винтом качества плавно найдите максимум самых ровных оборотов (или настройте по газоанализатору на CO 1.5 ± 0.5 %), затем повторно скорректируйте обороты винтом количества.',
    ],
  },
  {
    title: '6. Выставление базового УОЗ стробоскопом',
    tag: 'Обязательно после ремонта',
    steps: [
      'Прогрейте двигатель и убедитесь, что холостой ход стабилен.',
      'Снимите вакуумную трубку с корректора трамблера и обязательно ЗАГЛУШИТЕ её болтиком (чтобы не было подсоса).',
      'Ослабьте крепление трамблера и выставьте по метке 12° ± 2° до ВМТ (сверьте с подкапотной наклейкой — на части EU версий бывает 10°±2° или 0°±2° для кат.).',
      'Затяните трамблер и верните трубку на место.',
    ],
  },
];

const UPGRADE_CARDS = [
  {
    title: 'Полная замена вакуумных трубок на силикон + МБС',
    cost: 'Низкий бюджет',
    difficulty: 'Легко (1–2 часа)',
    verdict: 'Обязательно сделать первым',
    details:
      '90% проблем GA16DS («плавает ХХ», «не едет», «жрёт бензин») решаются заменой всех старых задубевших шлангов на силикон Ø4 мм, маслобензостойкие (МБС) шланги Ø6 мм на адсорбер, Ø8 мм на PCV и армированный Ø10 мм на ВУТ. Дополнительно поменяйте оба пластиковых тройника 14960 на металлические или свежие нейлоновые.',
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
    title: 'Аккуратная ревизия EGR / адсорбера EVAP',
    cost: 'Минимум',
    difficulty: 'Средне',
    verdict: 'С умом и без вреда',
    details:
      'Если клапан EGR заклинивает открытым или трубки адсорбера сгнили — лучше либо полностью восстановить линии по схеме U223A 0003, либо грамотно заглушить штуцеры EGR/EVAP герметичными колпачками. КАТЕГОРИЧЕСКИ НЕЛЬЗЯ глушить: ветку Boost Sensor с демпфером 14958Q, вентиляцию картера PCV, шланг ВУТ и вакуум-корректор трамблера!',
  },
  {
    title: 'Установка карбюратора «Солекс» (21053 / 21073 / 21083)',
    cost: 'Средний бюджет',
    difficulty: 'Сложно (нужен опыт)',
    verdict: 'Самая популярная замена Hitachi',
    details:
      'Когда родной полуэлектронный Hitachi сильно изношен, владельцы Primera-club ставят ДААЗ «Солекс» через текстолитовую или алюминиевую переходную плиту. Лучше брать 21053 (диффузоры 23×24 мм) или 21073 («Нива» 1.7 л), т.к. стандартному 21083 (21×23 мм) не хватает воздуха на верхах 16-клапанного GA16DS. Часто ставят носик ускорительного насоса от «Нивы», ручной подсос на тросике и подбирают жиклёр ЭМР (~60). Зажигание оставляют работать от родного трамблера/коммутатора.',
  },
  {
    title: 'Weber / Dellorto vs свап инжектора (GA16DE / SR20DE)',
    cost: 'Высокий бюджет',
    difficulty: 'Очень сложно',
    verdict: 'Рациональнее сразу свап на DE',
    details:
      'Установка спортивных карбюраторов Weber и заказных распредвалов для гражданской Primera P10 обходится очень дорого при небольшом приросте. Если хочется серьёзной надёжности и прибавки мощности, на форумах сходятся во мнении, что выгоднее и эффективнее сделать свап на инжекторный GA16DE (102 л.с.) или SR20DE.',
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#14181F]">
              Карбюратор Hitachi GA16DS: настройки и улучшение
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Заводские параметры, пошаговое обслуживание и проверенные доработки для Primera P10 (1993).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'specs', label: 'Настройки', icon: SlidersHorizontal },
                { id: 'maintenance', label: 'Обслуживание', icon: Wrench },
                { id: 'upgrades', label: 'Модернизация', icon: Sparkles },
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

        {/* SUB-TAB 1: Factory Specifications */}
        {subTab === 'specs' && (
          <div className="grid gap-4 md:grid-cols-2">
            {/* Highlighted Hitachi carburetor gap & adjustment table */}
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
          </div>
        )}

        {/* SUB-TAB 2: Step-by-step Maintenance */}
        {subTab === 'maintenance' && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FEFCE8] p-3.5 text-sm text-[#713F12]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#CA8A04]" />
              <span>
                <strong>Золотое правило Hitachi GA16DS:</strong> никогда не крутите винты качества/количества, пока не замените все треснувшие вакуумные трубки и не проверите подушку под карбюратором на подсос воздуха!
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

        {/* SUB-TAB 3: Upgrades & Modernization */}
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

            {/* Solex reference table */}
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

        {/* SUB-TAB 4: Glossary */}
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
