import { useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import { useAuth, type UserRole } from "@/store/auth";
import { mockClubs } from "@/mocks/clubs";
import { isValidPhone } from "@/lib/booking";

const inputClass =
  "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-violet-500";

const buttonClass =
  "w-full rounded-xl bg-violet-600 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500";

export function LoginPage() {
  const user = useAuth((s) => s.user);
  const login = useAuth((s) => s.login);
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState<UserRole>("player");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [clubId, setClubId] = useState(mockClubs[0].id);
  const [step, setStep] = useState<"form" | "code">("form");
  const [code, setCode] = useState("");

  if (user) {
    const fallback = user.role === "admin" ? "/admin" : "/profile";
    return <Navigate to={searchParams.get("redirect") ?? fallback} replace />;
  }

  const canSendCode = name.trim().length >= 2 && isValidPhone(phone);

  const roleTab = (value: UserRole, label: string) => (
    <button
      type="button"
      onClick={() => setRole(value)}
      className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
        role === value
          ? "bg-violet-600 text-white"
          : "text-neutral-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  const handleConfirm = () => {
    login({
      name: name.trim(),
      phone,
      role,
      clubId: role === "admin" ? clubId : null,
    });
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-black">
          G
        </div>
        <h1 className="text-3xl font-black">Вход в GameClubs</h1>
        <p className="mt-2 text-neutral-400">
          Брони и история в одном аккаунте
        </p>
      </div>

      <div className="space-y-5 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        {step === "form" ? (
          <>
            <div className="flex gap-1 rounded-xl bg-neutral-950 p-1">
              {roleTab("player", "Я игрок")}
              {roleTab("admin", "Я администратор клуба")}
            </div>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Имя"
              autoComplete="name"
              className={inputClass}
            />
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+7 700 000 00 00"
              autoComplete="tel"
              inputMode="tel"
              className={inputClass}
            />
            {role === "admin" && (
              <select
                value={clubId}
                onChange={(event) => setClubId(event.target.value)}
                className={inputClass}
              >
                {mockClubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              disabled={!canSendCode}
              onClick={() => setStep("code")}
              className={buttonClass}
            >
              Получить код по SMS
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-neutral-400">
              Код отправлен на <span className="text-white">{phone}</span>
            </p>
            <input
              type="text"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 4))
              }
              inputMode="numeric"
              placeholder="••••"
              className={`${inputClass} text-center text-2xl tracking-[0.5em]`}
            />
            <button
              type="button"
              disabled={code.length !== 4}
              onClick={handleConfirm}
              className={buttonClass}
            >
              Войти
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("form");
                setCode("");
              }}
              className="w-full text-sm text-neutral-400 hover:text-white"
            >
              Изменить номер
            </button>
          </>
        )}
      </div>
    </div>
  );
}
