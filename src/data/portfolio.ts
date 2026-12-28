export type PortfolioTag = 'kirpich' | 'kamen' | 'cokol';

/** Примеры отделки. Не подписывать как «наши работы», пока это не подтверждено для каждого дома. Описания отражают видимую отделку. */
export const portfolio: [name: string, alt: string, tags: PortfolioTag[]][] = [
  ['dom-korichnevye-bloki', 'Дом с песочным фасадом под крупный камень и коричневыми углами', ['kamen']],
  ['svetlyj-dom-seryj-cokol', 'Светлый фасад под гладкий камень, тёмно-серый цоколь', ['kamen', 'cokol']],
  ['zheltyj-kirpich-seryj-cokol', 'Дом под жёлтый кирпич с коричневыми углами и серым цоколем', ['kirpich', 'cokol']],
  ['sinij-kolotyj-kamen', 'Серо-синий фасад под колотый камень с белыми окнами', ['kamen']],
  ['temnyj-kirpich-svetlyj-kamen', 'Дом под тёмный кирпич, низ под светлый камень', ['kirpich', 'cokol']],
  ['svetlyj-kirpich-korichnevye-ugly', 'Двухэтажный дом под светлый кирпич с коричневыми углами', ['kirpich']],
  ['bezhevye-bloki-korichnevyj-cokol', 'Бежевый фасад под крупный камень, коричневый цоколь', ['kamen', 'cokol']],
  ['bordovyj-kamen', 'Бордовый фасад под камень', ['kamen']],
  ['ryzhij-i-temnyj-kirpich', 'Фасад под рыжий кирпич с тёмными вставками у окон', ['kirpich']],
  ['bezhevyj-dom-temnye-poyasa', 'Бежевый дом с тёмно-коричневыми углами и поясами', []],
  ['kremovye-bloki-bordovyj-cokol', 'Кремовый фасад под камень, бордовый цоколь', ['kamen', 'cokol']],
  ['svetlyj-kirpich-korichnevyj-kamen', 'Дом: верх под светлый кирпич, низ под коричневый камень', ['kirpich', 'kamen', 'cokol']],
  ['svetlyj-dom-terrakotovye-ugly', 'Светлый дом с терракотовыми углами и цоколем под кирпич', ['kirpich', 'cokol']],
];
