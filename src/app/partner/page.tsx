"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PhoneInput } from "@/components/PhoneInput";

export default function PartnerApplyPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    password2: "",
    city: "Алматы",
    nick: "",
    consent: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ referralCode: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 6) {
      setError("Пароль минимум 6 символов");
      return;
    }
    if (form.password !== form.password2) {
      setError("Пароли не совпадают");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/partners/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          password: form.password,
          city: form.city,
          nick: form.nick || undefined,
          consent: form.consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const map: Record<string, string> = {
          phone_taken: "Этот телефон уже зарегистрирован",
          email_taken: "Этот email уже зарегистрирован",
          nick_taken: "Ник занят — выберите другой",
          invalid_phone: "Проверьте номер телефона",
          validation: "Проверьте поля формы",
        };
        throw new Error(map[data.error] || data.error || "Ошибка");
      }
      setDone({ referralCode: data.partner.referralCode });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="container apply-layout">
        <section className="apply-copy">
          <p className="eyebrow">Реферальная программа</p>
          <h1 className="page-title">Рекомендуй CoCo’s и получай бонусы</h1>
          <p className="muted" style={{ margin: "0.75rem 0 0", maxWidth: 480, fontSize: "1.02rem" }}>
            Персональные ссылки на товары, учёт открытий и переходов в Kaspi. Бонусы начисляет
            администратор вручную.
          </p>

          <div className="apply-steps">
            {[
              ["1", "Регистрация", "Имя, телефон, email и пароль"],
              ["2", "Одобрение", "Админ проверяет заявку"],
              ["3", "Ссылки", "После одобрения — кабинет и ссылки"],
              ["4", "Бонусы", "Админ начисляет по результатам"],
            ].map(([n, t, d]) => (
              <div key={n} className="apply-step">
                <div className="apply-step__n">{n}</div>
                <div>
                  <strong>{t}</strong>
                  <span>{d}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <form
            onSubmit={onSubmit}
            className="panel form-stack"
            aria-hidden={done ? true : undefined}
            style={done ? { pointerEvents: "none", userSelect: "none" } : undefined}
          >
            <div>
              <h2 className="panel-title">Регистрация клиента</h2>
              <p className="panel-subtitle">
                После регистрации аккаунт должен одобрить администратор
              </p>
            </div>

            <div className="form-field">
              <label htmlFor="name">Ваше имя</label>
              <input
                id="name"
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="phone">Телефон</label>
              <PhoneInput
                id="phone"
                required
                placeholder="+77001234567"
                value={form.phone}
                onChange={(phone) => setForm((f) => ({ ...f, phone }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Пароль</label>
              <input
                id="password"
                className="input"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="password2">Пароль ещё раз</label>
              <input
                id="password2"
                className="input"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password2}
                onChange={(e) => setForm((f) => ({ ...f, password2: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="city">Город</label>
              <input
                id="city"
                className="input"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="nick">Ник (необязательно)</label>
              <input
                id="nick"
                className="input"
                placeholder="латиницей"
                value={form.nick}
                onChange={(e) => setForm((f) => ({ ...f, nick: e.target.value }))}
                disabled={Boolean(done)}
              />
            </div>

            <label className="form-checkbox">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
                required
                disabled={Boolean(done)}
              />
              <span>
                Согласен с{" "}
                <Link href="/offer" target="_blank">
                  офертой
                </Link>{" "}
                и{" "}
                <Link href="/privacy" target="_blank">
                  политикой
                </Link>
              </span>
            </label>

            {error && <p className="form-error">{error}</p>}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || !form.consent || Boolean(done)}
            >
              {loading ? "Отправляем…" : "Отправить заявку"}
            </button>

            <p className="muted" style={{ margin: 0, fontSize: "0.85rem", textAlign: "center" }}>
              Уже есть аккаунт? <Link href="/cabinet/login">Войти</Link>
            </p>
          </form>
        </section>
      </main>

      {done && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal-card form-stack"
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-success-title"
          >
            <p className="eyebrow">Заявка отправлена</p>
            <h2 id="apply-success-title" className="panel-title">
              Ожидайте одобрения
            </h2>
            <p className="panel-subtitle" style={{ marginBottom: 0 }}>
              Ваш реферальный ID: <code>{done.referralCode}</code>
            </p>
            <p className="muted" style={{ margin: 0 }}>
              Администратор проверит аккаунт. После одобрения войдите тем же телефоном/email и
              паролем.
            </p>
            <div className="form-stack" style={{ gap: "0.65rem", marginTop: "0.35rem" }}>
              <Link href="/cabinet/login" className="btn btn-primary btn-block">
                К входу
              </Link>
              <Link href="/" className="btn btn-ghost btn-block">
                На сайт
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
