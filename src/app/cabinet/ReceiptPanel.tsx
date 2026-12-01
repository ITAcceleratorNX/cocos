"use client";

import { useEffect, useState } from "react";
import { CLAIM_STATUS_RU, OCR_STATUS_RU } from "@/lib/receipts/labels";
import { receiptErrorMessage } from "@/lib/receipts/errors";
import { Select } from "@/components/ui/Select";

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
  const [claims, setClaims] = useState<Claim[]>([]);
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [referralEventId, setReferralEventId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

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
      setError("Выберите файл PDF, JPG или PNG");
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
        throw new Error(receiptErrorMessage(data.error, "Ошибка загрузки"));
      }
      setOk(
        data.duplicateWarning
          ? "Заявка отправлена. Внимание: похожий чек уже есть в системе."
          : "Чек отправлен на проверку",
      );
      setFile(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2 className="section-title">Подтверждение покупок</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Прикрепите чек или скрин из Kaspi (PDF / JPG / PNG). Админ проверит и начислит бонус.
      </p>

      <form onSubmit={onSubmit} className="form-stack" style={{ marginBottom: "1.25rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="productId">Товар</label>
            <Select
              id="productId"
              value={productId}
              required
              options={products.map((p) => ({ value: p.id, label: p.name }))}
              onChange={setProductId}
            />
          </div>
          <div className="form-field">
            <label htmlFor="eventId">Переход в Kaspi (необязательно)</label>
            <Select
              id="eventId"
              value={referralEventId}
              options={[
                { value: "", label: "—" },
                ...events.map((ev) => ({ value: ev.id, label: ev.label })),
              ]}
              onChange={setReferralEventId}
            />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="receipt">Файл чека</label>
          <input
            id="receipt"
            className="input"
            type="file"
            accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          {file && (
            <p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.85rem" }}>
              Выбрано: {file.name} ({Math.round(file.size / 1024)} КБ)
            </p>
          )}
        </div>
        {error && <p className="form-error">{error}</p>}
        {ok && <p className="form-ok">{ok}</p>}
        <button type="submit" className="btn btn-primary" disabled={loading || !productId}>
          {loading ? "Загружаем и распознаём…" : "Прикрепить чек"}
        </button>
      </form>

      <h3 className="section-title" style={{ fontSize: "1.05rem" }}>
        Мои заявки
      </h3>
      {claims.length === 0 ? (
        <p className="muted">Пока нет загруженных чеков.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Дата покупки</th>
                <th>Товар</th>
                <th>Сумма</th>
                <th>Чек №</th>
                <th>Статус</th>
                <th>OCR</th>
                <th>Бонус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.purchasedAt
                      ? new Date(c.purchasedAt).toLocaleString("ru-KZ")
                      : new Date(c.createdAt).toLocaleString("ru-KZ")}
                    {!c.purchasedAt && (
                      <div className="muted" style={{ fontSize: "0.72rem" }}>
                        загрузка
                      </div>
                    )}
                  </td>
                  <td>{c.product?.name || "—"}</td>
                  <td>{c.totalKzt != null ? `${c.totalKzt.toLocaleString("ru-KZ")} ₸` : "—"}</td>
                  <td>{c.receiptNumber || "—"}</td>
                  <td>
                    <span className="chip">{CLAIM_STATUS_RU[c.status] || c.status}</span>
                    {c.duplicateWarning && (
                      <div className="muted" style={{ fontSize: "0.75rem" }}>
                        возможный дубль
                      </div>
                    )}
                    {c.status === "REJECTED" && c.rejectReason && (
                      <div className="form-error" style={{ margin: "0.25rem 0 0", fontSize: "0.8rem" }}>
                        {c.rejectReason}
                      </div>
                    )}
                  </td>
                  <td>{OCR_STATUS_RU[c.ocrStatus] || c.ocrStatus}</td>
                  <td>
                    {c.bonusLedger
                      ? `+${c.bonusLedger.amountKzt.toLocaleString("ru-KZ")} ₸`
                      : "—"}
                  </td>
                  <td>
                    <a
                      className="btn btn-ghost btn-sm"
                      href={`/api/receipts/${c.id}/file`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Чек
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
