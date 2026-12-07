/// <reference types="node" />
import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const base = process.env["ATELIER_FRONTEND_URL"] || "http://localhost:5173";
const email = process.env["ATELIER_EMAIL"];
const password = process.env["ATELIER_PASSWORD"];
const screenshots = "../docs/screenshots";

test("вхід, CRUD клієнта й замовлення, звіти та завершення сеансу", async ({ page }) => {
  test.skip(!email || !password, "Set ATELIER_EMAIL and ATELIER_PASSWORD");
  test.setTimeout(60_000);
  await mkdir(screenshots, { recursive: true });

  await page.goto(base);
  await expect(page).toHaveURL(/\/login$/);
  await page.screenshot({ path: `${screenshots}/login.png` });
  await page.getByLabel("Електронна пошта").fill(email ?? "");
  await page.getByLabel("Пароль").fill(password ?? "");
  await page.getByRole("button", { name: "Увійти" }).click();
  await expect(page.getByRole("heading", { name: "Робочий простір ательє" })).toBeVisible();

  const nav = page.getByRole("navigation");
  await nav.getByRole("link", { name: "Клієнти" }).click();
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  expect(await page.getByRole("table").getByRole("row").count()).toBeGreaterThan(1);
  await page.screenshot({ path: `${screenshots}/clients.png` });
  await page.getByRole("link", { name: "Створити запис" }).click();
  await page.getByRole("button", { name: "Зберегти" }).click();
  await expect(page.getByText("Заповніть це поле.")).toHaveCount(2);
  await page.screenshot({ path: `${screenshots}/validation.png` });

  const name = `Браузерна перевірка ${Date.now()}`;
  const orderDate = new Date().toISOString().slice(0, 10);
  let clientUrl: string | undefined;
  let orderUrl: string | undefined;
  try {
    await page.getByLabel("Ім’я та прізвище").fill(name);
    await page.getByLabel("Телефон").fill(`+380${String(Date.now()).slice(-9)}`);
    await page.getByRole("button", { name: "Зберегти" }).click();
    await expect(page).toHaveURL(/\/clients\/\d+$/);
    clientUrl = page.url();
    await page.getByRole("link", { name: "Редагувати" }).click();
    await page.getByLabel("Ім’я та прізвище").fill(`${name} (змінено)`);
    await page.getByRole("button", { name: "Зберегти" }).click();
    await expect(page.getByRole("heading", { name: `${name} (змінено)` })).toBeVisible();

    await nav.getByRole("link", { name: "Замовлення", exact: true }).click();
    await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
    await page.screenshot({ path: `${screenshots}/orders.png` });
    await page.getByRole("link", { name: "Створити запис" }).click();
    await page.getByLabel("Клієнт").selectOption({ label: `${name} (змінено)` });
    await expect(page.getByLabel("Майстер").locator("option").nth(1)).toBeAttached();
    await page.getByLabel("Майстер").selectOption({ index: 1 });
    await page.getByLabel("Послуга").selectOption({ index: 1 });
    await page.getByLabel("Дата прийняття").fill(orderDate);
    await page.getByLabel("Термін виконання").fill(orderDate);
    await page.getByRole("button", { name: "Зберегти" }).click();
    await expect(page).toHaveURL(/\/orders\/\d+$/);
    orderUrl = page.url();
    await expect(page.getByText(`${name} (змінено)`, { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Редагувати" }).click();
    await page.getByLabel("Статус").selectOption("видано");
    await page.getByRole("button", { name: "Зберегти" }).click();
    await expect(page.getByText("видано", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Видалити запис" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Скасувати" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await page.getByRole("button", { name: "Видалити запис" }).click();
    await page.getByRole("button", { name: "Підтвердити видалення" }).click();
    await expect(page).toHaveURL(/\/orders\/?$/);
    orderUrl = undefined;

    await page.goto(clientUrl);
    await page.getByRole("button", { name: "Видалити запис" }).click();
    await page.getByRole("button", { name: "Підтвердити видалення" }).click();
    await expect(page).toHaveURL(/\/clients\/?$/);
    clientUrl = undefined;
    await expect(page.getByText(name, { exact: false })).toHaveCount(0);

    for (const section of ["Співробітники", "Послуги", "Матеріали", "Витрати матеріалів", "Примірки", "Запис на прийом"]) {
      await nav.getByRole("link", { name: section, exact: true }).click();
      await expect(page.getByRole("heading", { name: section, exact: true })).toBeVisible();
      await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
    }

    await nav.getByRole("link", { name: "Звіти" }).click();
    const workload = page.locator("section").filter({ has: page.getByRole("heading", { name: "Замовлення на пошив за останній місяць" }) }).last();
    await workload.getByRole("button", { name: "Сформувати" }).click();
    await expect(workload.getByRole("table").getByRole("row").nth(1)).toBeVisible();
    await page.screenshot({ path: `${screenshots}/reports.png` });

    await page.evaluate(() => sessionStorage.setItem("atelier-session", JSON.stringify({ state: { token: "expired-test-token" }, version: 0 })));
    const unauthorized = page.waitForResponse((response) =>
      new URL(response.url()).pathname === "/v1/clients" && response.status() === 401,
    );
    await page.goto(`${base}/clients`);
    await unauthorized;
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText("Сеанс завершився. Увійдіть знову.")).toBeVisible();
  } finally {
    if (orderUrl || clientUrl) {
      const api = process.env["ATELIER_API_URL"] || "http://localhost:4000/v1";
      const login = await page.request.post(`${api}/auth/login`, { data: { email, password } });
      if (login.ok()) {
        const { data: token } = await login.json() as { data: string };
        for (const url of [orderUrl, clientUrl]) {
          if (!url) continue;
          const response = await page.request.delete(`${api}${new URL(url).pathname}`, { headers: { Authorization: token } });
          expect([204, 404]).toContain(response.status());
        }
      }
    }
  }
});

test("CRUD довідників, витрат, примірок і прийомів", async ({ page }) => {
  test.skip(!email || !password, "Set ATELIER_EMAIL and ATELIER_PASSWORD");
  test.setTimeout(60_000);
  const suffix = Date.now().toString();
  const date = new Date().toISOString().slice(0, 10);
  const name = `Браузерна перевірка ${suffix}`;
  const materialName = `Тканина ${suffix}`;
  const nav = page.getByRole("navigation");
  const created: string[] = [];

  await page.goto(`${base}/login`);
  await page.getByLabel("Електронна пошта").fill(email ?? "");
  await page.getByLabel("Пароль").fill(password ?? "");
  await page.getByRole("button", { name: "Увійти" }).click();
  await expect(nav).toBeVisible();

  async function create(section: string, fill: () => Promise<void>) {
    await nav.getByRole("link", { name: section, exact: true }).click();
    await page.getByRole("link", { name: "Створити запис" }).click();
    await fill();
    const response = page.waitForResponse((response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname.startsWith("/v1/"),
    );
    await page.getByRole("button", { name: "Зберегти" }).click();
    expect((await response).status()).toBe(201);
    await expect(page.getByRole("link", { name: "Редагувати" })).toBeVisible();
    created.push(new URL(page.url()).pathname);
  }

  async function edit(fill: () => Promise<unknown>, expected: string) {
    await page.getByRole("link", { name: "Редагувати" }).click();
    await fill();
    await page.getByRole("button", { name: "Зберегти" }).click();
    await expect(page.locator("dd").getByText(expected, { exact: true })).toBeVisible();
  }

  try {
    await create("Співробітники", async () => {
      await page.getByLabel("Ім’я та прізвище").fill(name);
      await page.getByLabel("Посада").selectOption("майстер");
      await page.getByLabel("Телефон").fill(`+381${suffix.slice(-9)}`);
      await page.getByLabel("Зарплата").fill("10000");
    });
    await edit(() => page.getByLabel("Ім’я та прізвище").fill(`${name} (майстер)`), `${name} (майстер)`);

    await create("Послуги", async () => {
      await page.getByLabel("Назва послуги").fill(name);
      await page.getByLabel("Ціна, грн").fill("200");
    });
    await edit(() => page.getByLabel("Опис").fill("Оновлений опис послуги"), "Оновлений опис послуги");

    await create("Матеріали", async () => {
      await page.getByLabel("Назва матеріалу").fill(materialName);
      await page.getByLabel("Тип матеріалу").fill("тканина");
      await page.getByLabel("Одиниця виміру").fill("м");
      await page.getByLabel("Ціна за одиницю").fill("40");
      await page.getByLabel("Залишок").fill("10");
    });
    await edit(() => page.getByLabel("Одиниця виміру").fill("метр"), "метр");

    await create("Витрати матеріалів", async () => {
      await page.getByLabel("Замовлення").selectOption({ index: 1 });
      await page.getByLabel("Матеріал", { exact: false }).selectOption({ label: materialName });
      await page.getByLabel("Кількість").fill("2");
      await page.getByLabel("Ціна за одиницю").fill("40");
    });
    await edit(() => page.getByLabel("Кількість").fill("3"), "3");

    await create("Примірки", async () => {
      await page.getByLabel("Замовлення").selectOption({ index: 1 });
      await page.getByLabel("Майстер").selectOption({ label: `${name} (майстер)` });
      await page.getByLabel("Дата примірки").fill(date);
      await page.getByLabel("Час").fill("11:30");
    });
    await edit(() => page.getByLabel("Час").fill("13:30"), "13:30");

    await create("Запис на прийом", async () => {
      await page.getByLabel("Клієнт").selectOption({ index: 1 });
      await page.getByLabel("Дата").fill(date);
      await page.getByLabel("Час").fill("14:30");
    });
    await edit(() => page.getByLabel("Статус").selectOption("підтверджено"), "підтверджено");

    while (created.length) {
      const path = created[created.length - 1];
      await page.goto(`${base}${path}`);
      await page.getByRole("button", { name: "Видалити запис" }).click();
      await page.getByRole("button", { name: "Підтвердити видалення" }).click();
      await expect(page.getByRole("link", { name: "Створити запис" })).toBeVisible();
      created.pop();
    }
  } finally {
    if (created.length) {
      const api = process.env["ATELIER_API_URL"] || "http://localhost:4000/v1";
      const login = await page.request.post(`${api}/auth/login`, { data: { email, password } });
      expect(login.ok()).toBeTruthy();
      const { data: token } = await login.json() as { data: string };
      for (const path of created.reverse()) {
        const response = await page.request.delete(`${api}${path}`, { headers: { Authorization: token } });
        expect([204, 404]).toContain(response.status());
      }
    }
  }
});
