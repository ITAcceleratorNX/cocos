"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";

export function ProfileForm({
  bio,
  iin,
  payoutRequisites,
}: {
  bio: string;
  iin: string;
  payoutRequisites: string;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [form, setForm] = useState({ bio, iin, payoutRequisites });
  const [msg, setMsg] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setOk(false);
    try {
      const res = await fetch("/api/cabinet/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error === "validation" && form.iin && !/^\d{12}$/.test(form.iin)
            ? t("profile_iin_err")
            : t("profile_save_err"),
        );
      }
      setMsg(t("profile_saved"));
      setOk(true);
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="form-stack">
      <div className="form-field">
        <label htmlFor="bio">{t("profile_bio")}</label>
        <textarea
          id="bio"
          className="input"
          rows={3}
          maxLength={500}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder={t("profile_bio_ph")}
        />
      </div>
      <div className="form-field">
        <label htmlFor="iin">{t("profile_iin")}</label>
        <input
          id="iin"
          className="input"
          inputMode="numeric"
          maxLength={12}
          value={form.iin}
          onChange={(e) => setForm({ ...form, iin: e.target.value.replace(/\D/g, "") })}
          placeholder="000000000000"
        />
      </div>
      <div className="form-field">
        <label htmlFor="req">{t("profile_requisites")}</label>
        <input
          id="req"
          className="input"
          value={form.payoutRequisites}
          onChange={(e) => setForm({ ...form, payoutRequisites: e.target.value })}
          placeholder={t("profile_requisites_ph")}
        />
      </div>
      {msg && <p className={ok ? "form-ok" : "form-error"}>{msg}</p>}
      <button className="btn btn-primary btn-block-mobile" disabled={loading}>
        {loading ? t("profile_saving") : t("save")}
      </button>
    </form>
  );
}
