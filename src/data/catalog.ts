/** Цены, утеплители и фактуры. Каталог и калькулятор берут данные отсюда. */

/** Доплата за окраску в массе, руб/м² */
export const COLOR_SURCHARGE = 10;

export const thicknesses = [30, 50, 100] as const;
export type Thickness = (typeof thicknesses)[number];

export const insulations = [
  {
    id: 'penoplast',
    anchor: 'termopanel-penoplast',
    name: 'Пенопласт',
    from: 'из пенопласта',
    benefit: 'Экономичное решение',
    text: 'Хорошая теплоизоляция, лёгкий вес и доступная цена. Подходит для обычных фасадов без особых требований к влагостойкости и шумоизоляции.',
    prices: { 30: 35, 50: 40, 100: 50 },
  },
  {
    id: 'penopleks',
    anchor: 'termopanel-penopleks',
    name: 'Пеноплекс',
    from: 'из пеноплекса',
    benefit: 'Для цоколя и влажных мест',
    text: 'Экструдированный пенополистирол (XPS) не впитывает влагу и сохраняет жёсткость под нагрузкой. Хороший выбор для цоколя и участков с перепадами температуры.',
    prices: { 30: 40, 50: 45, 100: 52 },
  },
  {
    id: 'kamennaya-vata',
    anchor: 'termopanel-kamennaya-vata',
    name: 'Каменная вата',
    from: 'из каменной ваты',
    benefit: 'Огнестойкость и тишина',
    text: 'Высокая огнестойкость и хорошая звукоизоляция. Рекомендуем для деревянных домов и там, где важна пожарная безопасность.',
    prices: { 30: 45, 50: 50, 100: 71 },
  },
] as const satisfies readonly {
  id: string;
  anchor: string;
  name: string;
  from: string;
  benefit: string;
  text: string;
  prices: Record<Thickness, number>;
}[];
export type InsulationId = (typeof insulations)[number]['id'];

/** id совпадает с именем файла в src/assets/textures; colored — есть фото <id>-cvet */
export const textures = [
  { id: 'dikij-kamen-bolshoj', name: 'Дикий камень большой', colored: true },
  { id: 'kamen-leon', name: 'Камень леон', colored: false },
  { id: 'vyvetrennyj-slanec', name: 'Выветренный сланец', colored: false },
  { id: 'kamen-novyj', name: 'Камень новый', colored: false },
  { id: 'kamen-kolotyj', name: 'Камень колотый', colored: false },
  { id: 'filadelfiya', name: 'Филадельфия', colored: false },
  { id: 'staraya-kladka', name: 'Старая кладка', colored: true },
  { id: 'kladka-koroed', name: 'Кладка короед', colored: true },
  { id: 'kamen-kremlevskij', name: 'Камень кремлёвский', colored: false },
] as const;

/** Кто платит за доставку. Первая подходящая строка: площадь ≤ upTo (м²) */
export const deliveryTiers = [
  { upTo: 100, range: 'до 100 м²', text: 'доставку оплачивает покупатель' },
  { upTo: 300, range: 'от 101 до 300 м²', text: 'доставку оплачиваем пополам, 50/50' },
  { upTo: Infinity, range: 'от 301 м²', text: 'доставка бесплатно, за наш счёт' },
];
