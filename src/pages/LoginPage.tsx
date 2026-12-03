import { useState, type FormEvent } from "react";
import { Navigate, useSearchParams } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { login, register } from "@/api/auth";
import { errorMessage } from "@/api/client";
import { useAuth } from "@/store/auth";
import type { AuthResponse } from "@/types/user";

const inputClass =
  "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-violet-500";

const buttonClass =
  "w-full rounded-xl bg-violet-600 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500";

const demoAccounts = [
  { label: "Игрок", email: "player@theboys.kz", password: "password123" },
  { label: "Админ клуба", email: "admin@respawn-arena.kz", password: "admin12345" },
];

type Mode = "login" | "register";

export function LoginPage() {
  const user = useAuth((s) => s.user);
  const setSession = useAuth((s) => s.setSession);
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const auth = useMutation({
    mutationFn: (): Promise<AuthResponse> =>
      mode === "login"
        ? login(email.trim(), password)
        : register({
            email: email.trim(),
            password,
            name: name.trim(),
            phone: phone.trim() || undefined,
          }),
    onSuccess: (data) => setSession(data.accessToken, data.user),
  });

  if (user) {
    const fallback = user.role === "club_admin" ? "/admin" : "/profile";
    return <Navigate to={searchParams.get("redirect") ?? fallback} replace />;
  }

  const canSubmit =
    email.includes("@") &&
    password.length >= (mode === "register" ? 8 : 1) &&
    (mode === "login" || name.trim().length >= 2) &&
    !auth.isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) {
      auth.mutate();
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    auth.reset();
  };

  const tab = (value: Mode, label: string) => (
    <button
      type="button"
      onClick={() => switchMode(value)}
      className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
        mode === value ? "bg-violet-600 text-white" : "text-neutral-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-black">
          G
        </div>
        <h1 className="text-3xl font-black">
          {mode === "login" ? "Вход в GameClubs" : "Регистрация"}
        </h1>
        <p className="mt-2 text-neutral-400">Брони, оплата и история в одном аккаунте</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6"
      >
        <div className="flex gap-1 rounded-xl bg-neutral-950 p-1">
          {tab("login", "Вход")}
          {tab("register", "Регистрация")}
        </div>

        {mode === "register" && (
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Имя"
            autoComplete="name"
            className={inputClass}
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          autoComplete="email"
          className={inputClass}
        />
        {mode === "register" && (
          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Телефон (необязательно)"
            autoComplete="tel"
            inputMode="tel"
            className={inputClass}
          />
        )}
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={mode === "register" ? "Пароль, минимум 8 символов" : "Пароль"}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={inputClass}
        />

        {auth.isError && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {errorMessage(auth.error)}
          </p>
        )}

        <button type="submit" disabled={!canSubmit} className={buttonClass}>
          {auth.isPending ? "Подождите..." : mode === "login" ? "Войти" : "Создать аккаунт"}
        </button>
      </form>

      {mode === "login" && (
        <div className="mt-6 rounded-2xl border border-dashed border-neutral-800 p-4">
          <p className="mb-3 text-center text-xs uppercase tracking-wide text-neutral-500">
            Демо-аккаунты
          </p>
          <div className="grid grid-cols-2 gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  auth.reset();
                }}
                className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-left text-sm transition hover:border-violet-500"
              >
                <span className="block font-semibold">{account.label}</span>
                <span className="block truncate text-xs text-neutral-500">{account.email}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
