/** Цены, утеплители и фактуры. Каталог и калькулятор берут данные отсюда. */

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
    prices: { 30: 45, 50: 50, 100: 60 },
  },
  {
    id: 'penopleks',
    anchor: 'termopanel-penopleks',
    name: 'Пеноплекс',
    from: 'из пеноплекса',
    benefit: 'Для цоколя и влажных мест',
    text: 'Экструдированный пенополистирол (XPS) отличается низким водопоглощением и жёсткостью. Рассматриваем его для цоколя и участков с повышенной влажностью.',
    prices: { 30: 50, 50: 65, 100: 75 },
  },
  {
    id: 'kamennaya-vata',
    anchor: 'termopanel-kamennaya-vata',
    name: 'Каменная вата',
    from: 'из каменной ваты',
    benefit: 'Теплоизоляция и звукопоглощение',
    text: 'Каменная вата обладает теплоизоляционными и звукопоглощающими свойствами. Подходит для подбора фасадных решений с учётом материала стен и требований проекта.',
    prices: { 30: 60, 50: 65, 100: 85 },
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

/** Доплата за цветную панель, руб/м² */
export const colorExtra = 20;

/** Масса материала в расчёте на квадратный метр, кг. */
export const panelMassPerSquareMeter = 25;

export const materialCertification = 'При изготовлении термопанелей используем только сертифицированное сырьё. Готовые панели отдельно не сертифицируются.';

/** Цена серой панели, руб/м². Без толщины — самая тонкая, то есть цена «от» */
export const price = (id: InsulationId, thickness: Thickness = 30): number =>
  insulations.find((i) => i.id === id)!.prices[thickness];

export interface Texture {
  /** Совпадает с именем файла в src/assets/textures и адресом /faktury/<id>/ */
  id: string;
  name: string;
  group: 'kirpich' | 'kamen';
  look: string;
  fits: string;
  pair: string;
  /** Размеры панели в сантиметрах. */
  panelSize: readonly [width: number, height: number];
}

export function panelSizeLabel(texture: Texture): string {
  return `${texture.panelSize[0]} × ${texture.panelSize[1]} см`;
}

/** Геометрическая площадь панели по габаритам, м². */
export function panelArea(texture: Texture): number {
  return texture.panelSize[0] * texture.panelSize[1] / 10000;
}

/** Расчётная масса одной панели, кг. */
export function panelMass(texture: Texture): number {
  return panelArea(texture) * panelMassPerSquareMeter;
}

export const textures: readonly Texture[] = [
  {
    id: 'dikij-kamen-bolshoj', name: 'Дикий камень большой', group: 'kamen', panelSize: [56, 54],
    look: 'Узкие и широкие блоки со сколотой поверхностью чередуются в разном порядке. Рельеф глубокий, на солнце даёт заметную тень.',
    fits: 'Цоколь, углы, входная группа. На всём фасаде смотрится насыщенно, поэтому часто хватает акцента.',
    pair: 'kladka-koroed',
  },
  {
    id: 'kamen-leon', name: 'Камень Леон', group: 'kamen', panelSize: [74, 55],
    look: 'Крупные плоские блоки с тонкими прожилками и неровными швами. Рисунок спокойный, рельеф невысокий.',
    fits: 'Большие стены: крупный блок не рябит и не дробит фасад.',
    pair: 'kamen-kolotyj',
  },
  {
    id: 'vyvetrennyj-slanec', name: 'Выветренный сланец', group: 'kamen', panelSize: [64, 44],
    look: 'Тонкие горизонтальные пластины плотно уложены друг на друга. Отдельных швов почти не видно.',
    fits: 'Цоколь, простенки, эркер. Горизонтальные линии зрительно вытягивают стену в ширину.',
    pair: 'filadelfiya',
  },
  {
    id: 'kamen-novyj', name: 'Камень новый', group: 'kamen', panelSize: [50, 50],
    look: 'Гладкие плиты разного размера с обколотыми краями и широким швом.',
    fits: 'Фасад целиком: плиты разного размера выглядят живо, а гладкая поверхность не перегружает.',
    pair: 'dikij-kamen-bolshoj',
  },
  {
    id: 'kamen-kolotyj', name: 'Камень колотый', group: 'kamen', panelSize: [50, 50],
    look: 'Крупные прямоугольные блоки с грубой зернистой поверхностью и глубоким швом.',
    fits: 'Цоколь и нижний этаж: выглядит массивно и служит дому основанием.',
    pair: 'staraya-kladka',
  },
  {
    id: 'filadelfiya', name: 'Филадельфия', group: 'kirpich', panelSize: [50, 50],
    look: 'Ровные ряды крупного кирпича с лёгким сколом на поверхности и чёткими швами.',
    fits: 'Фасад целиком, особенно простые прямые стены: ряды держат строгий порядок.',
    pair: 'vyvetrennyj-slanec',
  },
  {
    id: 'staraya-kladka', name: 'Старая кладка', group: 'kirpich', panelSize: [50, 50],
    look: 'Скруглённые кирпичи разной длины с широкими швами, как в старинной стене.',
    fits: 'Дом в деревенском или классическом стиле, дача, пристройка.',
    pair: 'kamen-kolotyj',
  },
  {
    id: 'kladka-koroed', name: 'Кладка короед', group: 'kirpich', panelSize: [50, 50],
    look: 'Аккуратный длинный кирпич с короткими бороздками, похожими на следы короеда.',
    fits: 'Фасад целиком: самый привычный вид кирпичного дома.',
    pair: 'dikij-kamen-bolshoj',
  },
  {
    id: 'kladka-gladkaya', name: 'Кладка гладкая', group: 'kirpich', panelSize: [50, 50],
    look: 'Фактура под кирпич с гладкой лицевой поверхностью.',
    fits: 'Для фасадов, где предпочтителен рисунок кирпичной кладки с гладкой поверхностью.',
    pair: 'kamen-kremlevskij',
  },
  {
    id: 'kamen-kremlevskij', name: 'Камень кремлёвский', group: 'kamen', panelSize: [30, 60],
    look: 'Одна гладкая прямоугольная плита без мелкого рисунка.',
    fits: 'Сдержанный фасад, где важны ровные плоскости и крупный шаг.',
    pair: 'kamen-novyj',
  },
];

/** Кто платит за доставку. Первая подходящая строка: площадь ≤ upTo (м²) */
export const deliveryTiers = [
  { upTo: 100, range: 'до 100 м² включительно', text: 'доставку оплачивает покупатель' },
  { upTo: 300, range: 'свыше 100 до 300 м² включительно', text: 'доставку оплачиваем пополам, 50/50' },
  { upTo: Infinity, range: 'свыше 300 м²', text: 'доставка бесплатно, за наш счёт' },
];
