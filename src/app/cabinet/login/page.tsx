"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { PhoneInput } from "@/components/PhoneInput";
import { PasswordInput } from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import "@/app/storefront.css";

type IdKind = "phone" | "email";

const loginErrorKeys: Record<string, MessageKey> = {
  not_found: "login_err_not_found",
  blocked: "login_err_blocked",
  pending: "login_err_pending",
  no_password: "login_err_no_password",
  invalid_credentials: "login_err_bad_password",
};

export default function CabinetLoginPage() {
  const router = useRouter();
  const { t } = useI18n();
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
        const key = loginErrorKeys[data.error];
        throw new Error(key ? t(key) : t("login_err_generic"));
      }
      router.push(data.role === "admin" ? "/admin" : "/cabinet");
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
            <p className="sf-kicker">{t("login_eyebrow")}</p>
            <h1>{t("login_title")}</h1>
            <p className="sf-note">{t("login_subtitle")}</p>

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

            <form onSubmit={loginPassword}>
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
                    className={`sf-input ${error ? "is-error" : ""}`}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="sf-field">
                <label htmlFor="password">{t("login_password")}</label>
                <PasswordInput
                  id="password"
                  className={`sf-input ${error ? "is-error" : ""}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  minLength={6}
                />
              </div>
              {error && <p className="sf-error">{error}</p>}
              <button
                className="sf-btn sf-btn--primary sf-btn--block"
                style={{ marginTop: 16 }}
                disabled={loading}
              >
                {loading ? t("login_submitting") : t("login_submit")}
              </button>
              <p className="sf-note" style={{ textAlign: "center", marginTop: 14 }}>
                <Link href="/cabinet/recover">{t("login_forgot")}</Link>
                {" · "}
                <Link href="/partner">{t("login_to_register")}</Link>
              </p>
            </form>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
