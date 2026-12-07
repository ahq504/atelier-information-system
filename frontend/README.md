# Вебінтерфейс ательє

React-застосунок українською мовою для роботи із замовленнями, клієнтами, довідниками та звітами. TanStack Router керує навігацією, TanStack Query — запитами та кешем, Axios — доступом до API. Форми використовують React Hook Form і Zod, стан сеансу зберігає Zustand.

## Локальний запуск

Запустіть API та PostgreSQL за [основною інструкцією](../README.md#запуск). У `frontend` створіть `.env` із [.env.example](.env.example). Для локального API використовуйте `VITE_API_URL=http://localhost:4000/v1`.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

У Windows PowerShell використовуйте `pnpm.cmd`. Vite обслуговує інтерфейс на `http://localhost:5173`. Після зміни `.env` перезапустіть Vite.

## Код і перевірки

- [Маршрути](src/routes/) визначають сторінки входу, огляду, ресурсів і звітів.
- [Предметні модулі](src/features/) містять форми, запити та описи полів.
- [Налаштування Axios](src/common/api.ts) визначає базову адресу API та обробляє JWT.
- `pnpm run build` перевіряє TypeScript і збирає інтерфейс у `dist/`.
- `pnpm exec vitest run src` запускає тести компонентів. Підготовку до Playwright описано в [розділі тестування](../README.md#тестування).

## Походження шаблону

Інтерфейс створено на основі [se-frontend-boilerplate](https://github.com/University-of-Intelligent-Technologies/se-frontend-boilerplate). Автор вихідного [vite-react-boilerplate](https://github.com/RicardoValdovinos/vite-react-boilerplate) — Ricardo Valdovinos. Умови використання наведено в [ліцензії MIT](LICENSE).
