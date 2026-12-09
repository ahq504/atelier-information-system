# Технічна документація

Архітектура, контракти API та перевірки інформаційної системи ательє. Позначки №4–9 відповідають лабораторним роботам.

## Архітектура

```mermaid
flowchart LR
  Browser["React · TanStack Router · React Hook Form + Zod"]
  Query["TanStack Query"]
  API["Axios · JWT"]
  Router["Express · JWT · перевірка доступу"]
  Input["Middleware валідації"]
  Controller["Controller · DTO відповіді"]
  Service["Service · правила предметної області"]
  DB["TypeORM · PostgreSQL"]
  Browser --> Query --> API --> Router --> Input --> Controller --> Service --> DB
```

Маршрути фронтенду мають окремі екрани списку `/:resource`, створення `/:resource/new`, перегляду `/:resource/:id`, редагування `/:resource/:id/edit`, а також `/`, `/login` і `/reports`. Спільні форми та списки використовують описи полів у модулях сутностей. Компоненти відображають завантаження, помилки, порожні списки та підтвердження видалення. Реальні дані завантажуються через API.

## №4. Середовище, міграція й авторизація

[Інструкція запуску](../README.md#запуск) описує запуск через Docker Compose. Backend на Node.js 22 використовує Express 4, TypeORM 0.2.45 та PostgreSQL 14.2. Під час перевірки в `migrations` були зафіксовані `CreateUsers1590521920166`, `SeedUsers1590519635401` і `CreateAtelier1796574275804`. У восьми предметних таблицях після завершення перевірок було 126 записів. Демонстраційний seed повторно не запускався.

Вхід виконується через `POST /v1/auth/login`. Існуючий API повертає `data: "Bearer <JWT>"`. Без заголовка авторизації запит до предметного ресурсу повертає `401`. API обмежує доступ адміністративною роллю.

## №5. Модель сутностей і CRUD

[Модель, ER-діаграма, функціональні залежності та нормалізація](database.md). Замовлення пов’язане з клієнтом, майстром і послугою. Наприклад, у `GET /v1/orders/:id` є вкладені об’єкти `client`, `employee` і `service`, а в запиті на запис передаються їхні ключі.

| Ресурс під `/v1` | Ідентифікатор | Вкладені зв’язки |
|---|---|---|
| `/clients` | `client_id` | — |
| `/orders` | `order_id` | Клієнт, майстер, послуга |
| `/employees` | `employee_id` | — |
| `/services` | `service_id` | — |
| `/materials` | `material_id` | — |
| `/order-materials` | `order_id-material_id` | Замовлення, матеріал |
| `/fittings` | `fitting_id` | Замовлення, майстер |
| `/appointments` | `appointment_id` | Клієнт |

| Метод | URL відносно ресурсу | Успішна відповідь |
|---|---|---|
| GET | без суфікса | `200`, масив |
| POST | без суфікса | `201`, створений запис |
| GET | `/:id` | `200`, один запис |
| PATCH / PUT | `/:id` | `200`, змінений запис. Обидва методи в цьому API приймають часткові зміни |
| DELETE | `/:id` | `204`, порожнє тіло |

Успішні відповіді з тілом мають форму `{ message, data }`. `400` відповідає помилці валідації, `404` — відсутньому запису, `409` — конфлікту унікальності або зовнішнього ключа.

Імпортуйте [Atelier.postman_collection.json](../backend/postman/Atelier.postman_collection.json), заповніть локальні значення `email` і `password`, та запустіть Collection Runner послідовно. Колекція виконує вхід, автоматично підставляє JWT, створює контрольні записи, перевіряє звіти й видаляє контрольні записи у порядку, безпечному для зовнішніх ключів. Ідентифікатори контрольних рядків створюються під час прогону. У JSON-файлі немає заповненого JWT або пароля.

## №6. Шари backend і валідація

- [Controller](../backend/src/controllers/atelier/controller.ts) обробляє HTTP, формує потрібний статус і передає записи до DTO. Мапінг помилок обмежень PostgreSQL дає контрольовані `400` або `409`.
- [AtelierService](../backend/src/services/AtelierService.ts) викликає TypeORM `getRepository(resource.target)`. Наприклад, `findOne` отримує запис з указаними зв’язками й повертає `404`, коли ключ відсутній. Сервіс також перевіряє, що обраний співробітник є майстром, і перевіряє термін виконання.
- [AtelierResponseDTO](../backend/src/dto/AtelierResponseDTO.ts) бере лише описані поля, перетворює десяткові значення на числа для CRUD і формує вкладені об’єкти зв’язків.
- [validateAtelier](../backend/src/middleware/validation/atelier/validateAtelier.ts) перевіряє типи, обов’язковість, переліки значень, формати дат і точність чисел перед контролером. Під час редагування ігнорує поля, що є частиною ключа.

Перевірено `POST /v1/clients` з валідними іменем, телефоном та email, відповідь `201`. Тіло `{"client_name":"","client_email":"bad"}` дало `400`. Контрольний клієнт видалений після тесту.

[Скриншоти CRUD, вкладених даних та помилки 400 у Postman](../README.md#перевірка-в-postman).

## №7. Frontend і HMR

Збережено основу React 19/Vite 8 із TanStack Router та Tailwind CSS. Головний маршрут показує статистику клієнтів, замовлень, записів на прийом і примірок. Дії з огляду ведуть до списків або форми створення замовлення.

Перевірка HMR у браузері змінила контур блоку огляду без перезавантаження сторінки. Початковий CSS відновлено, а видимий контур зник через HMR.

## №8–9. Запити, форми та сеанс

[Axios](../frontend/src/common/api.ts) читає `VITE_API_URL`. Перехоплювач додає `Authorization: Bearer <JWT>`, зберігає поновлений токен із заголовка `token` і завершує поточний сеанс при `401`. [Zustand](../frontend/src/store/session.ts) нормалізує токен під час входу, зберігає його в `sessionStorage` та очищає при виході. Кеш очищається під час зміни сеансу.

[Хук клієнтів](../frontend/src/features/clients/queries.ts) викликає `useRecords("clients")`, [хук замовлень](../frontend/src/features/orders/queries.ts) — `useRecords("orders")`. Спільний [модуль TanStack Query](../frontend/src/features/atelier/queries.ts) читає `response.data.data`, кешує списки й деталі та інвалідує залежні запити після мутацій, бо DTO містять вкладені назви пов’язаних записів.

[React Hook Form](../frontend/src/features/atelier/RecordForm.tsx) використовує `zodResolver(recordSchema(entity))`. [Схема Zod](../frontend/src/features/atelier/validation.ts) перевіряє довжину полів, email, дати, суми та вибір зі списків. Наприклад, якщо `order_deadline < order_date`, помилка прив’язується до `order_deadline`. У формі замовлення клієнта, майстра й послугу обирають за підписами, отриманими від API.

### Конфігурація Axios

Клієнт використовує `VITE_API_URL` і додає `/v1`, якщо суфікса ще немає. Перехоплювач запиту додає заголовок авторизації з поточного сеансу. Фрагмент з [api.ts](../frontend/src/common/api.ts).

```ts
const configuredUrl = (import.meta.env["VITE_API_URL"] || "http://localhost:4000").replace(/\/+$/, "");
const requestSessions = new WeakMap<InternalAxiosRequestConfig, number>();

export const api = axios.create({
  baseURL: configuredUrl.endsWith("/v1") ? configuredUrl : `${configuredUrl}/v1`,
  timeout: 10000,
});
```

```ts
api.interceptors.request.use((config) => {
  const { token, session } = useSession.getState();
  if (token && config.url !== "/auth/login") {
    config.headers.set("Authorization", `Bearer ${token}`);
    requestSessions.set(config, session);
  }
  return config;
});
```

### Запити і мутації TanStack Query

Ключ списку містить назву ресурсу, а функція запиту повертає `data` з оболонки API та приймає сигнал скасування. Створення й редагування повторно використовують один хук. Після успіху він інвалідує предметні запити, оскільки назва пов’язаної сутності могла змінитися. Фрагменти з [queries.ts](../frontend/src/features/atelier/queries.ts).

```ts
export const listOptions = (path: Resource) => queryOptions({
  queryKey: ["atelier", path, "list"],
  queryFn: async ({ signal }) => (await api.get<ApiResponse<Row[]>>(`/${path}`, { signal })).data.data,
});

export function useRecords(path: Resource) {
  return useQuery(listOptions(path));
}
```

```ts
  const save = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: Payload }) => {
      const response = id
        ? await api.patch<ApiResponse<Row>>(`/${path}/${id}`, data)
        : await api.post<ApiResponse<Row>>(`/${path}`, data);
      return response.data.data;
    },
    onSuccess: refresh,
  });
```

### Схема Zod

Схема складається з правил полів конкретної сутності. Додаткова перевірка порівнює дати замовлення й прив’язує помилку до поля терміну. Форма підключає схему через `zodResolver`. Фрагмент з [validation.ts](../frontend/src/features/atelier/validation.ts).

```ts
export function recordSchema(entity: Entity) {
  const shape: Record<string, z.ZodType<string, string>> = {};
  for (const field of entity.fields) shape[field.name] = rule(field);
  return z.object(shape).superRefine((values, ctx) => {
    const date = values["order_date"];
    const deadline = values["order_deadline"];
    if (entity.path === "orders" && date && deadline && deadline < date) {
      ctx.addIssue({ code: "custom", path: ["order_deadline"], message: "Термін не може передувати даті прийняття." });
    }
  });
}
```

### Рішення і проблеми під час розробки

| Проблема | Реалізація |
| --- | --- |
| Локальний URL API міг містити `/v1` або лише адресу сервера. | Конфігурація видаляє кінцеві слеші та додає префікс один раз. |
| API повертає токен із префіксом `Bearer`, який легко продублювати. | Сховище сеансу нормалізує токен, а Axios формує заголовок. Відповідь `401` завершує лише відповідний сеанс. |
| Вкладені назви можуть застаріти в кеші після зміни довідника. | Успішні мутації інвалідують усі предметні запити. |
| Форма передає рядки, а API очікує числові ключі й суми. | `toPayload` перетворює поля перед відправленням, підтримує десяткову кому та оминає незмінні частини складеного ключа. |
| Помилку терміну потрібно показати біля відповідного поля. | Zod перевіряє пару дат до відправлення, сервер повторно перевіряє правило незалежно від форми. |

## Звіти

| GET під `/v1` | Параметри | Результат |
|---|---|---|
| `/reports/materials` | `clientId`, `date` (`YYYY-MM-DD`) | Витрата матеріалів для замовлень клієнта на дату прийняття |
| `/reports/workload` | — | Кількість замовлень на пошив за останній місяць для кожного майстра |
| `/reports/fittings` | `clientId` | Дата, час, замовлення й майстер для кожної примірки клієнта |

[Опис SQL та результати psql](database.md#індивідуальне-завдання-3).

## Перевірка

HTTP-скрипт відтворює запити з Postman-колекції, перевіряє статуси та пов’язані дані. Для контрольних рядків він також перевіряє суму витрати 225 грн, одне замовлення на пошив у нового майстра та час примірки 11:30. Після видалення кожного контрольного рядка показ окремого запису повернув `404`. Некоректна дата у звіті повернула `400`.

```powershell
# Задайте локальні ATELIER_EMAIL та ATELIER_PASSWORD.
Set-Location backend
node scripts/verify-atelier.mjs
Set-Location ../frontend
npm.cmd run build
pnpm.cmd exec playwright test e2e/atelier.spec.ts --project chromium --workers 1 --reporter line
```

Для Playwright потрібен браузер Chromium. Змінна `ATELIER_BROWSER` дозволяє вказати виконуваний файл установленого Edge. Успішно пройшли два браузерні сценарії. Перший перевірив вхід, CRUD клієнтів і замовлень, валідацію форми, зміну стану на «видано», скасування видалення, звіт і повернення на сторінку входу після `401`. Другий виконав CRUD для шести решти сутностей, зокрема редагування витрати зі складеним ключем. Збірка frontend і перевірка TypeScript backend у Docker пройшли успішно.

| Екран | Знімок Playwright |
|---|---|
| Вхід | [login.png](screenshots/login.png) |
| Клієнти | [clients.png](screenshots/clients.png) |
| Замовлення | [orders.png](screenshots/orders.png) |
| Помилки форми | [validation.png](screenshots/validation.png) |
| Звіти | [reports.png](screenshots/reports.png) |
| Edge DevTools · Network, XHR клієнтів і замовлень | [network.png](screenshots/network.png) |

## Обмеження та розвиток

Предметні маршрути доступні адміністратору. Посада працівника в `employee` є предметним атрибутом. Для подальшого RBAC необхідно зв’язати облікові записи `users` з профілями клієнтів або співробітників і перевіряти ресурси на сервері. Клієнт матиме доступ до власних записів, майстер — до призначених замовлень і примірок, менеджер — до оформлення та видачі, адміністратор — до облікових записів і довідників.

Зараз зміна статусу «видано» доступна в адміністративній формі. Окремий дозвіл менеджера, журнал переходів і обмеження порядку переходів є наступними кроками. Витрата матеріалу зберігається окремо від залишку в довіднику. Автоматичне списання потребує окремої транзакційної операції. Списки завантажуються цілком, що відповідає навчальному обсягу даних.
