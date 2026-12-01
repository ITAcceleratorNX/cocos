"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PayPartnerButton({
  partnerId,
  amountKzt,
  partnerName,
}: {
  partnerId: string;
  amountKzt: number;
  partnerName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    if (
      !confirm(
        `Отметить выплату ${amountKzt.toLocaleString("ru-KZ")} ₸ партнёру «${partnerName}»? Баланс бонусов будет списан.`,
      )
    ) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, amountKzt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Ошибка");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="btn btn-ghost btn-xs"
        disabled={loading || amountKzt <= 0}
        onClick={pay}
      >
        {loading ? "…" : "Выплачено"}
      </button>
      {error && (
        <div className="form-error" style={{ margin: "0.25rem 0 0", fontSize: "0.75rem" }}>
          {error}
        </div>
      )}
    </div>
  );
}
