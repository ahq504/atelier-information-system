import axios, { type InternalAxiosRequestConfig } from "axios";
import { useSession } from "../store/session";

const configuredUrl = (import.meta.env["VITE_API_URL"] || "http://localhost:4000").replace(/\/+$/, "");
const requestSessions = new WeakMap<InternalAxiosRequestConfig, number>();

export const api = axios.create({
  baseURL: configuredUrl.endsWith("/v1") ? configuredUrl : `${configuredUrl}/v1`,
  timeout: 10000,
});

export interface ApiResponse<T> {
  message: string;
  data: T;
}

api.interceptors.request.use((config) => {
  const { token, session } = useSession.getState();
  if (token && config.url !== "/auth/login") {
    config.headers.set("Authorization", `Bearer ${token}`);
    requestSessions.set(config, session);
  }
  return config;
});

api.interceptors.response.use((response) => {
  const state = useSession.getState();
  const token: unknown = response.headers["token"];
  if (state.token && requestSessions.get(response.config) === state.session && typeof token === "string") {
    state.refresh(token);
  }
  return response;
}, (error: unknown) => {
  const state = useSession.getState();
  if (axios.isAxiosError(error) && error.response?.status === 401 &&
      error.config && requestSessions.get(error.config) === state.session) {
    state.signOut(true);
  }
  return Promise.reject(error);
});

export function errorMessage(error: unknown, login = false) {
  if (!axios.isAxiosError(error) || !error.response) return "Не вдалося з’єднатися із сервером. Спробуйте ще раз.";
  switch (error.response.status) {
    case 400: return login ? "Перевірте дані для входу." : "Сервер відхилив введені дані. Перевірте поля форми.";
    case 401: return login ? "Неправильна пошта або пароль." : "Сеанс завершився. Увійдіть знову.";
    case 403: return "У вас немає доступу до цієї дії.";
    case 404: return login ? "Неправильна пошта або пароль." : "Запис не знайдено.";
    case 409: return "Запис уже існує або пов’язаний з іншими записами.";
    default: return "Помилка сервера. Спробуйте ще раз.";
  }
}
