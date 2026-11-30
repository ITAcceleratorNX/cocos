"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { PhoneInput } from "@/components/PhoneInput";

type IdKind = "phone" | "email";

export default function CabinetLoginPage() {
  const router = useRouter();
  const [idKind, setIdKind] = useState<IdKind>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loginPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const identity = idKind === "phone" ? { phone } : { email };
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...identity, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const map: Record<string, string> = {
          not_found: "Аккаунт не найден",
          blocked: "Аккаунт заблокирован",
          pending: "Аккаунт на проверке — дождитесь одобрения администратора",
          no_password: "Пароль не задан — восстановите через «Забыли пароль?»",
          invalid_credentials: "Неверный пароль",
        };
        throw new Error(map[data.error] || "Ошибка входа");
      }
      router.push(data.role === "admin" ? "/admin" : "/cabinet");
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
              <p className="eyebrow">CoCo’s</p>
              <h1 className="panel-title">Вход</h1>
              <p className="panel-subtitle">Телефон или email и пароль</p>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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

            <form onSubmit={loginPassword} className="form-stack">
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
              <div className="form-field">
                <label htmlFor="password">Пароль</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  minLength={6}
                />
              </div>
              {error && <p className="form-error">{error}</p>}
              <button className="btn btn-primary btn-block" disabled={loading}>
                {loading ? "Входим…" : "Войти"}
              </button>
              <p className="muted" style={{ margin: 0, textAlign: "center", fontSize: "0.85rem" }}>
                <Link href="/cabinet/recover">Забыли пароль?</Link>
                {" · "}
                <Link href="/partner">Регистрация</Link>
              </p>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
