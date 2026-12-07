import { useMutation } from "@tanstack/react-query";
import { Navigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api, errorMessage, type ApiResponse } from "../../common/api";
import { useSession } from "../../store/session";

const schema = z.object({
  email: z.string().trim().pipe(z.email("Введіть коректну електронну пошту.")),
  password: z.string().min(1, "Введіть пароль."),
});

export function Login() {
  const { token, expired, signIn } = useSession();
  const { register, handleSubmit, formState: { errors } } = useForm<z.input<typeof schema>>({ resolver: zodResolver(schema) });
  const login = useMutation({
    mutationFn: async (values: z.output<typeof schema>) => (await api.post<ApiResponse<string>>("/auth/login", values)).data.data,
    onSuccess: signIn,
  });
  if (token) return <Navigate to="/" replace />;

  return <section className="login-wrap">
    <div className="login-intro">
      <span className="brand-mark" aria-hidden="true">✂</span>
      <h1>Ательє</h1>
      <p>Замовлення, клієнти та робота майстерні в одному місці.</p>
    </div>
    <div className="panel login-panel">
      <h2>Вхід до системи</h2>
      <p className="subtitle mt-2">Увійдіть, щоб відкрити робочий простір.</p>
      {expired && <p className="field-error mt-4" role="status">Сеанс завершився. Увійдіть знову.</p>}
      <form className="mt-6 grid gap-5" noValidate onSubmit={handleSubmit((values) => login.mutate(values))}>
        <div>
          <label htmlFor="email">Електронна пошта</label>
          <input className="control" id="email" type="email" autoComplete="username" aria-invalid={!!errors.email} {...register("email")} />
          {errors.email && <p className="field-error" role="alert">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="password">Пароль</label>
          <input className="control" id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
          {errors.password && <p className="field-error" role="alert">{errors.password.message}</p>}
        </div>
        {login.isError && <p className="field-error" role="alert">{errorMessage(login.error, true)}</p>}
        <button className="button" disabled={login.isPending}>{login.isPending ? "Вхід…" : "Увійти"}</button>
      </form>
    </div>
  </section>;
}
