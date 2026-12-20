"use client";

import { useEffect, useId, useRef, useState } from "react";
import { claimStatusLabel, ocrStatusLabel } from "@/lib/receipts/labels";
import { receiptErrorMessage } from "@/lib/receipts/errors";
import { Select } from "@/components/ui/Select";
import { useI18n } from "@/components/I18nProvider";

const ACCEPT = new Set(["application/pdf", "image/jpeg", "image/jpg", "image/png"]);
const ACCEPT_ATTR = "application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png";

function pickReceiptFile(list: FileList | File[] | null): File | null {
  const file = list?.[0] || null;
  if (!file) return null;
  const type = (file.type || "").toLowerCase();
  const byExt = /\.(pdf|jpe?g|png)$/i.test(file.name);
  if (!ACCEPT.has(type) && !byExt) return null;
  return file;
}

type Product = { id: string; name: string };
type EventOpt = { id: string; label: string };
type Claim = {
  id: string;
  status: string;
  ocrStatus: string;
  createdAt: string;
  purchasedAt: string | null;
  receiptNumber: string | null;
  totalKzt: number | null;
  rejectReason: string | null;
  duplicateWarning: boolean;
  product: { id: string; name: string } | null;
  bonusLedger: { amountKzt: number } | null;
};

export function ReceiptPanel({
  products,
  events,
}: {
  products: Product[];
  events: EventOpt[];
}) {
  const { t, locale } = useI18n();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [referralEventId, setReferralEventId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  function assignFile(next: File | null) {
    if (!next) {
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(next);
    setError(null);
    setOk(null);
  }

  async function load() {
    const res = await fetch("/api/receipts");
    const data = await res.json();
    if (res.ok) setClaims(data.claims || []);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError(t("receipts_pick_file"));
      return;
    }
    setLoading(true);
    setError(null);
    setOk(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("productId", productId);
      if (referralEventId) fd.set("referralEventId", referralEventId);
      const res = await fetch("/api/receipts", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(receiptErrorMessage(data.error, t("error")));
      }
      setOk(data.duplicateWarning ? t("receipts_ok_dup") : t("receipts_ok"));
      assignFile(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error"));
    } finally {
      setLoading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const next = pickReceiptFile(e.dataTransfer.files);
    if (!next) {
      setError(t("receipts_bad_type"));
      return;
    }
    assignFile(next);
  }

  return (
    <section className="panel">
      <h2 className="section-title">{t("receipts_title")}</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        {t("receipts_hint")}
      </p>

      <form onSubmit={onSubmit} className="form-stack" style={{ marginBottom: "1.25rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="productId">{t("receipts_product")}</label>
            <Select
              id="productId"
              value={productId}
              required
              options={products.map((p) => ({ value: p.id, label: p.name }))}
              onChange={setProductId}
            />
          </div>
          <div className="form-field">
            <label htmlFor="eventId">{t("receipts_event")}</label>
            <Select
              id="eventId"
              value={referralEventId}
              options={[
                { value: "", label: t("receipts_none") },
                ...events.map((ev) => ({ value: ev.id, label: ev.label })),
              ]}
              onChange={setReferralEventId}
            />
          </div>
        </div>
        <div className="form-field">
          <span className="label" id={`${inputId}-label`}>
            {t("receipts_file")}
          </span>
          <input
            ref={inputRef}
            id={inputId}
            className="sr-only"
            type="file"
            accept={ACCEPT_ATTR}
            aria-labelledby={`${inputId}-label`}
            onChange={(e) => {
              const next = pickReceiptFile(e.target.files);
              if (!next && e.target.files?.length) {
                setError(t("receipts_bad_type"));
                e.target.value = "";
                return;
              }
              assignFile(next);
            }}
          />
          <div
            className={`dropzone ${dragging ? "is-dragging" : ""} ${file ? "has-file" : ""}`}
            role="button"
            tabIndex={0}
            aria-describedby={`${inputId}-hint`}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDragging(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setDragging(false);
              }
            }}
            onDrop={onDrop}
          >
            <div className="dropzone__icon" aria-hidden>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 16V7m0 0 3.5 3.5M12 7 8.5 10.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 16.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {file ? (
              <>
                <p className="dropzone__title">{file.name}</p>
                <p id={`${inputId}-hint`} className="dropzone__hint">
                  {Math.round(file.size / 1024)} {t("receipts_drop_replace")}
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    assignFile(null);
                  }}
                >
                  {t("receipts_remove_file")}
                </button>
              </>
            ) : (
              <>
                <p className="dropzone__title">{t("receipts_drop_title")}</p>
                <p id={`${inputId}-hint`} className="dropzone__hint">
                  {t("receipts_drop_hint")}
                </p>
              </>
            )}
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        {ok && <p className="form-ok">{ok}</p>}
        <button type="submit" className="btn btn-primary" disabled={loading || !productId}>
          {loading ? t("receipts_submitting") : t("receipts_submit")}
        </button>
      </form>

      <h3 className="section-title" style={{ fontSize: "1.05rem" }}>
        {t("receipts_my")}
      </h3>
      {claims.length === 0 ? (
        <p className="muted">{t("receipts_empty")}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("receipts_col_purchase_date")}</th>
                <th>{t("receipts_product")}</th>
                <th>{t("receipts_col_sum")}</th>
                <th>{t("receipts_col_number")}</th>
                <th>{t("receipts_col_status")}</th>
                <th>{t("receipts_col_ocr")}</th>
                <th>{t("receipts_col_bonus")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.purchasedAt
                      ? new Date(c.purchasedAt).toLocaleString(dateLocale)
                      : new Date(c.createdAt).toLocaleString(dateLocale)}
                    {!c.purchasedAt && (
                      <div className="muted" style={{ fontSize: "0.72rem" }}>
                        {t("receipts_upload_label")}
                      </div>
                    )}
                  </td>
                  <td>{c.product?.name || t("receipts_none")}</td>
                  <td>
                    {c.totalKzt != null
                      ? `${c.totalKzt.toLocaleString(dateLocale)} ₸`
                      : t("receipts_none")}
                  </td>
                  <td>{c.receiptNumber || t("receipts_none")}</td>
                  <td>
                    <span className="chip">{claimStatusLabel(c.status, locale)}</span>
                    {c.duplicateWarning && (
                      <div className="muted" style={{ fontSize: "0.75rem" }}>
                        {t("receipts_dup_hint")}
                      </div>
                    )}
                    {c.status === "REJECTED" && c.rejectReason && (
                      <div className="form-error" style={{ margin: "0.25rem 0 0", fontSize: "0.8rem" }}>
                        {c.rejectReason}
                      </div>
                    )}
                  </td>
                  <td>{ocrStatusLabel(c.ocrStatus, locale)}</td>
                  <td>
                    {c.bonusLedger
                      ? `+${c.bonusLedger.amountKzt.toLocaleString(dateLocale)} ₸`
                      : t("receipts_none")}
                  </td>
                  <td>
                    <a
                      className="btn btn-ghost btn-sm"
                      href={`/api/receipts/${c.id}/file`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("receipts_open")}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
