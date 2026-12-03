# GameClubs · команда TheBoys

Платформа, где можно найти компьютерные клубы города на карте и списком, сравнить цены, зоны и железо и забронировать место онлайн.

- Фронтенд: React 19 + TypeScript + Vite + Tailwind + TanStack Query + Zustand + Leaflet (корень репозитория)
- Бэкенд: NestJS 11 + TypeORM + PostgreSQL 16 (папка `backend`, подробности в `backend/README.md`)

## Запуск

Нужны Node.js 20+ и PostgreSQL 16 (проще всего через Docker).

1. Бэкенд, в первом терминале:

```bash
cd backend
cp .env.example .env
docker compose up -d
npm install
npm run migration:run
npm run seed
npm run start:dev
```

API: http://localhost:3000, документация Swagger: http://localhost:3000/docs

2. Фронтенд, во втором терминале, из корня репозитория:

```bash
cp .env.example .env
npm install
npm run dev
```

Сайт: http://localhost:5173

В Windows PowerShell вместо `cp` используй `copy`.

## Демо-аккаунты

| Роль | Email | Пароль |
|---|---|---|
| Игрок | `player@theboys.kz` | `password123` |
| Администратор Respawn Arena | `admin@respawn-arena.kz` | `admin12345` |

На странице входа есть кнопки, которые подставляют эти данные. Админы других клубов: `admin@<id клуба>.kz` с тем же паролем.

## Что умеет

- Каталог клубов с фильтрами и сортировкой, карта с поиском «рядом со мной»
- Страница клуба: зоны, тарифы, характеристики ПК, отзывы и рейтинг
- Регистрация и вход по email и паролю (JWT)
- Бронирование: тариф, дата и время с учётом часов работы клуба, выбор мест на схеме зала
- Места держатся 10 минут до оплаты, сервер не даёт забронировать одно место дважды
- Тестовая онлайн-оплата (деньги не списываются)
- «Мои брони»: активные и история, оплата, отмена с возвратом
- Кабинет администратора клуба: брони по дням, подтверждение оплаты на кассе, отмена, редактор цен и режима работы

## Проверки

```bash
npm run lint
npm run build
cd backend && npm run test:e2e
```
