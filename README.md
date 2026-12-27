# stefistroika.by

Сайт фасадных термопанелей: Astro + React, на выходе обычные статические файлы.

- `npm ci`, затем `npm run dev` — разработка (http://localhost:4321)
- `npm run check`, `npm test`, `npm run build` — проверка и сборка в `dist/`

## Где что менять

- Цены, утеплители, фактуры, условия доставки: `src/data/catalog.ts`
- Телефон, адрес, часы работы, вопросы: `src/data/site.ts`
- Страницы под поисковые запросы (под кирпич, с пенопластом и другие): `src/data/landings.ts`
- Размер и вес панелей: `src/data/catalog.ts`, поля `panelSize`, `weight` у каждой фактуры
- Страницы городов: `src/data/cities.ts`
- Плитка и монтаж: `src/pages/plitka.astro`, `src/pages/montazh.astro`
- Выполненные дома с городом и ценой: `src/data/projects.ts` (пример внутри), фото в `src/assets/raboty/`
- Тексты для карточек Google и Яндекса: `docs/business-profile.md`
- «Примеры отделки»: `.jpg` в `src/assets/projects/`, порядок и описания в `src/components/Projects.astro`. Первое фото крупное, от 1200 px. Фото с чужими водяными знаками не ставить
- Большая картинка на главной: `src/assets/site/hero.jpg`, горизонтальная, от 2000 px. Верхний край переходит в фон, его цвета слева направо — `--sky` в `src/styles/home.css`

## Публикация

В панели хостинга: обработчик PHP 7.4, «Website public directory» = `dist`.

1. `npm run build`, затем заменить папку `dist` на сервере новой, вместе со скрытым `.htaccess`. Остальные файлы проекта на сервер не нужны.
2. Один раз: скопировать `lead.config.example.php` на сервер как `lead.config.php`, рядом с `dist`, **не внутрь**, и заполнить. Без него форма заявок не работает.
3. Отправить тестовую заявку. В `npm run dev` форма всегда показывает ошибку: PHP там не выполняется.
