"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { PhoneInput } from "@/components/PhoneInput";
import { PasswordInput } from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import "@/app/storefront.css";

type IdKind = "phone" | "email";

export default function RecoverPasswordPage() {
  const router = useRouter();
  const { t } = useI18n();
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
      if (!res.ok) throw new Error(t("recover_not_found"));
      setStep("reset");
      setHint(
        data.code
          ? t("recover_code_dev", { code: data.code })
          : data.channel === "email"
            ? t("recover_code_email")
            : t("recover_code_sms"),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError(t("partner_err_password_short"));
      return;
    }
    if (password !== password2) {
      setError(t("partner_err_password_mismatch"));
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
        throw new Error(data.error === "invalid_code" ? t("recover_invalid_code") : t("error"));
      }
      router.push("/cabinet");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="storefront">
      <StoreHeader />
      <main className="sf-auth">
        <div className="sf-container">
          <div className="sf-auth-card">
            <p className="sf-kicker">{t("recover_eyebrow")}</p>
            <h1>{t("recover_title")}</h1>
            <p className="sf-note">{t("recover_subtitle")}</p>

            {step === "id" ? (
              <form onSubmit={requestCode}>
                <div className="sf-tabs">
                  <button
                    type="button"
                    className={`sf-btn sf-btn--sm ${idKind === "phone" ? "sf-btn--primary" : "sf-btn--secondary"}`}
                    onClick={() => setIdKind("phone")}
                  >
                    {t("login_phone")}
                  </button>
                  <button
                    type="button"
                    className={`sf-btn sf-btn--sm ${idKind === "email" ? "sf-btn--primary" : "sf-btn--secondary"}`}
                    onClick={() => setIdKind("email")}
                  >
                    {t("login_email")}
                  </button>
                </div>
                {idKind === "phone" ? (
                  <div className="sf-field">
                    <label htmlFor="phone">{t("login_phone")}</label>
                    <PhoneInput
                      id="phone"
                      value={phone}
                      onChange={setPhone}
                      placeholder="+77001234567"
                      required
                      className="sf-input"
                    />
                  </div>
                ) : (
                  <div className="sf-field">
                    <label htmlFor="email">{t("login_email")}</label>
                    <input
                      id="email"
                      className="sf-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                )}
                {error && <p className="sf-error">{error}</p>}
                <button
                  className="sf-btn sf-btn--primary sf-btn--block"
                  style={{ marginTop: 16 }}
                  disabled={loading}
                >
                  {loading ? t("recover_sending") : t("recover_send_code")}
                </button>
                <p className="sf-note" style={{ textAlign: "center", marginTop: 14 }}>
                  <Link href="/cabinet/login">{t("recover_back_login")}</Link>
                </p>
              </form>
            ) : (
              <form onSubmit={resetPassword}>
                {hint && <p className="sf-ok">{hint}</p>}
                <div className="sf-field">
                  <label htmlFor="code">{t("recover_code")}</label>
                  <input
                    id="code"
                    className={`sf-input ${error ? "is-error" : ""}`}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    inputMode="numeric"
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="password">{t("recover_new_password")}</label>
                  <PasswordInput
                    id="password"
                    className="sf-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="sf-field">
                  <label htmlFor="password2">{t("recover_new_password2")}</label>
                  <PasswordInput
                    id="password2"
                    className="sf-input"
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    minLength={6}
                    required
                    autoComplete="new-password"
                  />
                </div>
                {error && <p className="sf-error">{error}</p>}
                <button
                  className="sf-btn sf-btn--primary sf-btn--block"
                  style={{ marginTop: 16 }}
                  disabled={loading}
                >
                  {loading ? t("recover_saving") : t("recover_submit")}
                </button>
                <button
                  type="button"
                  className="sf-btn sf-btn--ghost sf-btn--block"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    setStep("id");
                    setError(null);
                  }}
                >
                  {t("recover_back")}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
