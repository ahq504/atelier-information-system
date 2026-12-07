# Серверна частина ательє

Express API на TypeScript керує довідниками, замовленнями, прийомами, примірками та витратами матеріалів. TypeORM працює з PostgreSQL. Типовий шлях запиту проходить через маршрут, middleware авторизації та валідації, контролер, сервіс і сховище даних.

## Локальний запуск

Налаштуйте `backend/.env`, запустіть сервіси Docker Compose та заповніть нову базу за [інструкцією запуску](../README.md#запуск). API доступне під `http://localhost:4000/v1`. У Docker API з’єднується з `db_postgres:5432`, а з хоста PostgreSQL доступний на `localhost:8432`.

Для запуску API на хості з PostgreSQL у Docker використовуйте Node.js 22. Запустіть лише `db_postgres` через той самий Compose, налаштуйте `PG_HOST=127.0.0.1` і `PG_PORT=8432` у локальному `.env` та виконайте в `backend`:

```sh
npm ci --ignore-scripts
npm run migration:run
npm run seed:run
npm run dev
```

У Windows PowerShell використовуйте `npm.cmd`. Якщо порт `4000` уже зайнятий контейнером API, для окремого процесу на хості задайте інший `PORT`.

## API та перевірки

- `POST /v1/auth/login` повертає JWT у полі `data`. Предметні маршрути вимагають `Authorization: Bearer <JWT>` і роль адміністратора.
- Предметні ресурси підтримують GET, POST, PATCH, PUT і DELETE. Структуру відповідей, ідентифікатори та звітні маршрути описано в [технічній документації](../docs/report.md).
- [Postman-колекція](postman/Atelier.postman_collection.json) перевіряє авторизацію, CRUD, валідацію та звіти. Скрипт `node scripts/verify-atelier.mjs` виконує HTTP-перевірку з локальними `ATELIER_EMAIL` і `ATELIER_PASSWORD`.
- `npm run tsc` перевіряє типи, `npm run build` збирає застосунок у `dist/`.

## Походження шаблону

Серверну частину створено на основі [se-backend-boilerplate](https://github.com/University-of-Intelligent-Technologies/se-backend-boilerplate). Автор вихідного [typeorm-express-typescript](https://github.com/mkosir/typeorm-express-typescript) — mkosir. Умови використання наведено в [ліцензії MIT](LICENSE).
