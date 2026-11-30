"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { PhoneInput } from "@/components/PhoneInput";

type IdKind = "phone" | "email";

export default function RecoverPasswordPage() {
  const router = useRouter();
  const [idKind, setIdKind] = useState<IdKind>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [step, setStep] = useState<"id" | "reset">("id");
  const [hint, setHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const identity = idKind === "phone" ? { phone } : { email };

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(identity),
      });
      const data = await res.json();
      if (!res.ok) throw new Error("Клиент не найден");
      setStep("reset");
      setHint(
        data.code
          ? `Код: ${data.code}`
          : data.channel === "email"
            ? "Код отправлен на email"
            : "Код отправлен в SMS",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError("Пароль минимум 6 символов");
      return;
    }
    if (password !== password2) {
      setError("Пароли не совпадают");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...identity, code, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error === "invalid_code" ? "Неверный код" : "Ошибка");
      }
      router.push("/cabinet");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-shell">
        <div className="container-narrow">
          <div className="panel form-stack">
            <div>
              <p className="eyebrow">Кабинет</p>
              <h1 className="panel-title">Восстановление пароля</h1>
              <p className="panel-subtitle">SMS или email с кодом — только для сброса пароля</p>
            </div>

            {step === "id" ? (
              <form onSubmit={requestCode} className="form-stack">
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${idKind === "phone" ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => setIdKind("phone")}
                  >
                    Телефон
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${idKind === "email" ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => setIdKind("email")}
                  >
                    Email
                  </button>
                </div>
                {idKind === "phone" ? (
                  <div className="form-field">
                    <label htmlFor="phone">Телефон</label>
                    <PhoneInput
                      id="phone"
                      value={phone}
                      onChange={setPhone}
                      placeholder="+77001234567"
                      required
                    />
                  </div>
                ) : (
                  <div className="form-field">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      className="input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                )}
                {error && <p className="form-error">{error}</p>}
                <button className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? "Отправляем…" : "Получить код"}
                </button>
                <p className="muted" style={{ margin: 0, textAlign: "center", fontSize: "0.85rem" }}>
                  <Link href="/cabinet/login">Назад ко входу</Link>
                </p>
              </form>
            ) : (
              <form onSubmit={resetPassword} className="form-stack">
                {hint && <p className="form-ok">{hint}</p>}
                <div className="form-field">
                  <label htmlFor="code">Код</label>
                  <input
                    id="code"
                    className="input"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    inputMode="numeric"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="password">Новый пароль</label>
                  <input
                    id="password"
                    className="input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="password2">Ещё раз</label>
                  <input
                    id="password2"
                    className="input"
                    type="password"
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                {error && <p className="form-error">{error}</p>}
                <button className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? "Сохраняем…" : "Сменить пароль"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  onClick={() => {
                    setStep("id");
                    setError(null);
                  }}
                >
                  Назад
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
