"use client";

import { useEffect, useId, useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";

export function WholesaleModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { lt, t, locale } = useStoreT();

  const titleId = useId();
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    type: "wholesale",
    message: "",
  });

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setOk(false);
    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t("error"));
      }
      setOk(true);
      setForm((f) => ({ ...f, message: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="sf-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sf-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="sf-modal__head">
          <h2 id={titleId} className="sf-title">
            {lt("modal_title")}
          </h2>
          <button type="button" className="sf-btn sf-btn--ghost" onClick={onClose} aria-label={lt("modal_close")}>
            ✕
          </button>
        </div>
        <p className="sf-note">
          {lt("modal_sub")}
        </p>
        <form onSubmit={onSubmit}>
          <div className="sf-field">
            <label htmlFor="wh-name">{lt("modal_name")}</label>
            <input
              id="wh-name"
              className="sf-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={lt("modal_name_ph")}
            />
          </div>
          <div className="sf-field">
            <label htmlFor="wh-phone">{lt("modal_phone")}</label>
            <input
              id="wh-phone"
              className="sf-input"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+7 (700) 000-00-00"
            />
          </div>
          <div className="sf-field">
            <label htmlFor="wh-email">{lt("modal_email")}</label>
            <input
              id="wh-email"
              className="sf-input"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="sf-field">
            <label htmlFor="wh-type">{lt("modal_type")}</label>
            <select
              id="wh-type"
              className="sf-input"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="wholesale">{lt("modal_type1")}</option>
              <option value="clinic">{lt("modal_type2")}</option>
              <option value="ugc">{lt("modal_type3")}</option>
              <option value="other">{lt("modal_type4")}</option>
            </select>
          </div>
          {error && <p className="sf-error">{error}</p>}
          {ok && (
            <p className="sf-ok">
              {locale === "kk" ? "Өтінім қабылданды" : "Заявка принята"}
            </p>
          )}
          <button
            type="submit"
            className="sf-btn sf-btn--primary sf-btn--block"
            disabled={loading}
          >
            {loading ? t("loading") : lt("modal_submit")}
          </button>
        </form>
      </div>
    </div>
  );
}
