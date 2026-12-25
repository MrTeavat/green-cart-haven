# Green Cart Haven

Лендинг продуктового магазина: фильтр по категориям, корзина, мобильное меню, адаптив.

Сайт: https://green-cart-haven.vercel.app

Дизайн: Rumi Aktar, [Figma Community](https://www.figma.com/design/LbzO9CYGvtQdxXGJgkn8dB/Green-Cart-Haven-Website-Landing-Page-Design--Community-).

## Запуск

Чистые HTML, CSS и JavaScript, без сборки и зависимостей. Открой `index.html` в браузере или запусти локальный сервер:

```bash
python3 -m http.server 8000
```

и зайди на http://localhost:8000.

## Что где

- `index.html` — разметка и тексты
- `style.css` — стили, цвета, адаптив
- `app.js` — категории, товары, цена (`PRICE`), корзина
- `img/` — картинки

## Деплой на Vercel

```bash
npx vercel login
npx vercel deploy --prod
```

Настройки менять не нужно: это статический сайт без сборки.

## Чего пока нет

- Оформления заказа и оплаты
- Страниц из подвала и ссылок на соцсети (показывают «coming soon»)
- Товаров в категории Drinks, а в Fruits только один
