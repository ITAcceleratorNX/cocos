"use client";

import { useState } from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { PhoneInput } from "@/components/PhoneInput";
import { PasswordInput } from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import "@/app/storefront.css";

const applyErrorKeys: Record<string, MessageKey> = {
  phone_taken: "partner_err_phone_taken",
  email_taken: "partner_err_email_taken",
  nick_taken: "partner_err_nick_taken",
  invalid_phone: "partner_err_phone",
  validation: "partner_err_validation",
};

export default function PartnerApplyPage() {
  const { t } = useI18n();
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ referralCode: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErr: Record<string, string> = {};
    if (form.password.length < 6) nextErr.password = t("partner_err_password_short");
    if (form.password !== form.password2) nextErr.password2 = t("partner_err_password_mismatch");
    if (!form.consent) nextErr.consent = t("partner_err_validation");
    setFieldErrors(nextErr);
    if (Object.keys(nextErr).length) return;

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
        const key = applyErrorKeys[data.error];
        throw new Error(key ? t(key) : data.error || t("error"));
      }
      setDone({ referralCode: data.partner.referralCode });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  const steps: [string, MessageKey, MessageKey][] = [
    ["1", "partner_step1_t", "partner_step1_d"],
    ["2", "partner_step2_t", "partner_step2_d"],
    ["3", "partner_step3_t", "partner_step3_d"],
    ["4", "partner_step4_t", "partner_step4_d"],
  ];

  return (
    <div className="storefront">
      <StoreHeader />
      <main className="sf-auth">
        <div className="sf-container">
          {done ? (
            <div className="sf-auth-card" style={{ textAlign: "center" }}>
              <p className="sf-kicker">{t("partner_success_eyebrow")}</p>
              <h1>{t("partner_success_title")}</h1>
              <p className="sf-note">
                {t("partner_success_id")} <code>{done.referralCode}</code>
              </p>
              <p className="sf-note">{t("partner_success_body")}</p>
              <Link
                href="/cabinet/login"
                className="sf-btn sf-btn--primary sf-btn--block"
                style={{ marginTop: 16 }}
              >
                {t("partner_to_login")}
              </Link>
              <Link
                href="/"
                className="sf-btn sf-btn--secondary sf-btn--block"
                style={{ marginTop: 8 }}
              >
                {t("partner_to_site")}
              </Link>
            </div>
          ) : (
            <div className="sf-register">
              <section>
                <p className="sf-kicker">{t("partner_eyebrow")}</p>
                <h1 className="sf-title">{t("partner_title")}</h1>
                <p className="sf-note">{t("partner_lead")}</p>
                <div className="sf-steps">
                  {steps.map(([n, titleKey, descKey]) => (
                    <div key={n} className="sf-step">
                      <div className="sf-step__n">{n}</div>
                      <div>
                        <strong>{t(titleKey)}</strong>
                        <span>{t(descKey)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <form className="sf-auth-card" onSubmit={onSubmit} style={{ maxWidth: "none" }}>
                <h2 className="sf-title" style={{ fontSize: "1.35rem" }}>
                  {t("partner_form_title")}
                </h2>
                <p className="sf-note">{t("partner_form_sub")}</p>

                <div className="sf-field">
                  <label htmlFor="name">{t("partner_name")}</label>
                  <input
                    id="name"
                    className="sf-input"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="phone">{t("partner_phone")}</label>
                  <PhoneInput
                    id="phone"
                    required
                    placeholder="+77001234567"
                    value={form.phone}
                    onChange={(phone) => setForm((f) => ({ ...f, phone }))}
                    className="sf-input"
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="email">{t("partner_email")}</label>
                  <input
                    id="email"
                    className="sf-input"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="password">{t("partner_password")}</label>
                  <PasswordInput
                    id="password"
                    className={`sf-input ${fieldErrors.password ? "is-error" : ""}`}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  />
                  {fieldErrors.password && <p className="sf-error">{fieldErrors.password}</p>}
                </div>
                <div className="sf-field">
                  <label htmlFor="password2">{t("partner_password2")}</label>
                  <PasswordInput
                    id="password2"
                    className={`sf-input ${fieldErrors.password2 ? "is-error" : ""}`}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={form.password2}
                    onChange={(e) => setForm((f) => ({ ...f, password2: e.target.value }))}
                  />
                  {fieldErrors.password2 && <p className="sf-error">{fieldErrors.password2}</p>}
                </div>
                <div className="sf-field">
                  <label htmlFor="city">{t("partner_city")}</label>
                  <input
                    id="city"
                    className="sf-input"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="nick">{t("partner_nick")}</label>
                  <input
                    id="nick"
                    className="sf-input"
                    placeholder={t("partner_nick_ph")}
                    value={form.nick}
                    onChange={(e) => setForm((f) => ({ ...f, nick: e.target.value }))}
                  />
                </div>

                <label className="sf-checkbox">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
                    required
                  />
                  <span>
                    {t("partner_consent_before")}{" "}
                    <Link href="/offer" target="_blank">
                      {t("partner_offer")}
                    </Link>{" "}
                    {t("partner_and")}{" "}
                    <Link href="/privacy" target="_blank">
                      {t("partner_privacy")}
                    </Link>
                  </span>
                </label>

                {error && <p className="sf-error">{error}</p>}

                <button
                  type="submit"
                  className="sf-btn sf-btn--primary sf-btn--block"
                  style={{ marginTop: 16 }}
                  disabled={loading || !form.consent}
                >
                  {loading ? t("partner_submitting") : t("partner_submit")}
                </button>

                <p className="sf-note" style={{ textAlign: "center", marginTop: 14 }}>
                  {t("partner_have_account")} <Link href="/cabinet/login">{t("nav_login")}</Link>
                </p>
              </form>
            </div>
          )}
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
