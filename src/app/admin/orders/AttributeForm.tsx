"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";

export function AttributeForm({
  orderId,
  partners,
}: {
  orderId: string;
  partners: { id: string; nick: string }[];
}) {
  const router = useRouter();
  const [partnerId, setPartnerId] = useState(partners[0]?.id || "");

  async function submit() {
    if (!partnerId) return;
    await fetch(`/api/admin/orders/${orderId}/attribute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerId, note: "manual admin" }),
    });
    router.refresh();
  }

  return (
    <div className="admin-actions">
      <Select
        className="ui-select--compact"
        value={partnerId}
        options={partners.map((p) => ({ value: p.id, label: p.nick }))}
        onChange={setPartnerId}
      />
      <button type="button" className="btn btn-ghost btn-xs" onClick={submit}>
        OK
      </button>
    </div>
  );
}

