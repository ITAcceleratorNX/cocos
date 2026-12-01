"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { receiptErrorMessage } from "@/lib/receipts/errors";

type Line = {
  id?: string;
  name: string;
  quantity: number;
  unitPriceKzt: number | null;
  lineTotalKzt: number | null;
  matchedProductId: string | null;
  includedInBonus: boolean;
};

type Product = { id: string; name: string };

export function ClaimActions({
  claimId,
  initial,
  products,
  status,
  duplicateWarning,
}: {
  claimId: string;
  initial: {
    receiptNumber: string | null;
    receiptSeller: string | null;
    purchasedAt: string | null;
    totalKzt: number | null;
    cocoTotalKzt: number | null;
    lineItems: Line[];
  };
  products: Product[];
  status: string;
  duplicateWarning: boolean;
}) {
  const router = useRouter();
  const [receiptNumber, setReceiptNumber] = useState(initial.receiptNumber || "");
  const [receiptSeller, setReceiptSeller] = useState(initial.receiptSeller || "");
  const [purchasedAt, setPurchasedAt] = useState(
    initial.purchasedAt ? initial.purchasedAt.slice(0, 16) : "",
  );
  const [totalKzt, setTotalKzt] = useState(String(initial.totalKzt ?? ""));
  const [cocoTotal, setCocoTotal] = useState(String(initial.cocoTotalKzt ?? ""));
  const [lines, setLines] = useState<Line[]>(initial.lineItems);
  const [rejectReason, setRejectReason] = useState("");
  const [bonusMode, setBonusMode] = useState<"percent" | "fixed">("percent");
  const [bonusPercent, setBonusPercent] = useState("15");
  const [bonusFixed, setBonusFixed] = useState("1000");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const previewBonus = useMemo(() => {
    const base = Number(cocoTotal) || 0;
    if (bonusMode === "percent") return Math.round((base * Number(bonusPercent || 0)) / 100);
    return Number(bonusFixed) || 0;
  }, [bonusMode, bonusPercent, bonusFixed, cocoTotal]);

  function payloadBase() {
    return {
      receiptNumber: receiptNumber || null,
      receiptSeller: receiptSeller || null,
      purchasedAt: purchasedAt || null,
      totalKzt: totalKzt === "" ? null : Number(totalKzt),
      cocoTotalKzt: cocoTotal === "" ? null : Number(cocoTotal),
      lineItems: lines.map((l) => ({
        id: l.id,
        name: l.name,
        quantity: Number(l.quantity) || 1,
        unitPriceKzt: l.unitPriceKzt,
        lineTotalKzt: l.lineTotalKzt,
        matchedProductId: l.matchedProductId,
        includedInBonus: l.includedInBonus,
      })),
    };
  }

  async function run(action: "save" | "confirm" | "reject" | "award") {
    setLoading(true);
    setError(null);
    setOk(null);
    try {
      const body: Record<string, unknown> = { action, ...payloadBase() };
      if (action === "reject") body.rejectReason = rejectReason;
      if (action === "award") {
        body.bonusMode = bonusMode;
        if (bonusMode === "percent") body.bonusPercent = Number(bonusPercent);
        else body.bonusFixedKzt = Number(bonusFixed);
      }
      const res = await fetch(`/api/admin/receipts/${claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(receiptErrorMessage(data.error));
      }
      setOk("Сохранено");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  const locked = status === "BONUS_PAID";

  return (
    <div className="form-stack">
      {duplicateWarning && (
        <p className="form-error">
          Возможный дубль чека. Подтверждение и начисление заблокированы, пока не разберёте.
        </p>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label>Номер чека / заказа</label>
          <input
            className="input"
            value={receiptNumber}
            onChange={(e) => setReceiptNumber(e.target.value)}
            disabled={locked}
          />
        </div>
        <div className="form-field">
          <label>Продавец</label>
          <input
            className="input"
            value={receiptSeller}
            onChange={(e) => setReceiptSeller(e.target.value)}
            disabled={locked}
          />
        </div>
        <div className="form-field">
          <label>Дата покупки</label>
          <DateTimePicker
            value={purchasedAt}
            onChange={setPurchasedAt}
            disabled={locked}
          />
        </div>
        <div className="form-field">
          <label>Сумма чека ₸</label>
          <input
            className="input"
            type="number"
            value={totalKzt}
            onChange={(e) => setTotalKzt(e.target.value)}
            disabled={locked}
          />
        </div>
        <div className="form-field">
          <label>Сумма CoCo’s ₸</label>
          <input
            className="input"
            type="number"
            value={cocoTotal}
            onChange={(e) => setCocoTotal(e.target.value)}
            disabled={locked}
          />
        </div>
      </div>

      <h3 className="section-title" style={{ fontSize: "1.05rem" }}>
        Позиции
      </h3>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Кол-во</th>
              <th>Цена</th>
              <th>Сумма</th>
              <th>Каталог</th>
              <th>В бонус</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, idx) => (
              <tr key={l.id || idx}>
                <td>
                  <input
                    className="input"
                    value={l.name}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = { ...l, name: e.target.value };
                      setLines(next);
                    }}
                  />
                </td>
                <td>
                  <input
                    className="input"
                    type="number"
                    style={{ width: 70 }}
                    value={l.quantity}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = { ...l, quantity: Number(e.target.value) || 1 };
                      setLines(next);
                    }}
                  />
                </td>
                <td>
                  <input
                    className="input"
                    type="number"
                    style={{ width: 90 }}
                    value={l.unitPriceKzt ?? ""}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = {
                        ...l,
                        unitPriceKzt: e.target.value === "" ? null : Number(e.target.value),
                      };
                      setLines(next);
                    }}
                  />
                </td>
                <td>
                  <input
                    className="input"
                    type="number"
                    style={{ width: 90 }}
                    value={l.lineTotalKzt ?? ""}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = {
                        ...l,
                        lineTotalKzt: e.target.value === "" ? null : Number(e.target.value),
                      };
                      setLines(next);
                    }}
                  />
                </td>
                <td>
                  <Select
                    value={l.matchedProductId || ""}
                    disabled={locked}
                    options={[
                      { value: "", label: "—" },
                      ...products.map((p) => ({ value: p.id, label: p.name })),
                    ]}
                    onChange={(v) => {
                      const next = [...lines];
                      next[idx] = { ...l, matchedProductId: v || null };
                      setLines(next);
                    }}
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={l.includedInBonus}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = { ...l, includedInBonus: e.target.checked };
                      setLines(next);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!locked && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() =>
            setLines((prev) => [
              ...prev,
              {
                name: "",
                quantity: 1,
                unitPriceKzt: null,
                lineTotalKzt: null,
                matchedProductId: null,
                includedInBonus: true,
              },
            ])
          }
        >
          + позиция
        </button>
      )}

      <div className="admin-actions" style={{ flexWrap: "wrap", gap: 8 }}>
        <button type="button" className="btn btn-ghost" disabled={loading || locked} onClick={() => run("save")}>
          Сохранить правки
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || locked || duplicateWarning}
          onClick={() => run("confirm")}
        >
          Подтвердить покупку
        </button>
      </div>

      <div className="panel" style={{ padding: "1rem", margin: 0 }}>
        <h3 className="section-title" style={{ fontSize: "1.05rem" }}>
          Начислить бонус
        </h3>
        <div className="form-grid">
          <div className="form-field">
            <label>Способ</label>
            <Select
              value={bonusMode}
              disabled={locked}
              options={[
                { value: "percent", label: "% от CoCo’s суммы" },
                { value: "fixed", label: "Фикс ₸" },
              ]}
              onChange={(v) => setBonusMode(v as "percent" | "fixed")}
            />
          </div>
          {bonusMode === "percent" ? (
            <div className="form-field">
              <label>Процент</label>
              <input
                className="input"
                type="number"
                value={bonusPercent}
                disabled={locked}
                onChange={(e) => setBonusPercent(e.target.value)}
              />
            </div>
          ) : (
            <div className="form-field">
              <label>Сумма ₸</label>
              <input
                className="input"
                type="number"
                value={bonusFixed}
                disabled={locked}
                onChange={(e) => setBonusFixed(e.target.value)}
              />
            </div>
          )}
        </div>
        <p className="muted">Итого к начислению: <strong>{previewBonus.toLocaleString("ru-KZ")} ₸</strong></p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || locked || duplicateWarning}
          onClick={() => run("award")}
        >
          Начислить бонус
        </button>
      </div>

      <div className="panel" style={{ padding: "1rem", margin: 0 }}>
        <h3 className="section-title" style={{ fontSize: "1.05rem" }}>
          Отклонить
        </h3>
        <div className="form-field">
          <label>Причина</label>
          <textarea
            className="input"
            rows={2}
            value={rejectReason}
            disabled={locked}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={loading || locked || !rejectReason.trim()}
          onClick={() => run("reject")}
        >
          Отклонить заявку
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}
      {ok && <p className="form-ok">{ok}</p>}
    </div>
  );
}
