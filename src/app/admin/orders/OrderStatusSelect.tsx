"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/Select";

const STATUSES = [
  "COMPLETED",
  "ACCEPTED_BY_MERCHANT",
  "APPROVED_BY_BANK",
  "CANCELLED",
  "RETURNED",
  "OTHER",
] as const;

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();

  async function onChange(next: string) {
    await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
  }

  return (
    <Select
      className="ui-select--compact"
      value={status}
      options={STATUSES.map((s) => ({ value: s, label: s }))}
      onChange={onChange}
    />
  );
}
