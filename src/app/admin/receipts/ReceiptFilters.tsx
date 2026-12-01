"use client";

import { FilterBar } from "@/components/ui/FilterBar";
import { CLAIM_STATUS_RU } from "@/lib/receipts/labels";

export function ReceiptFilters({
  status,
  partnerId,
  from,
  to,
  partners,
}: {
  status: string;
  partnerId: string;
  from: string;
  to: string;
  partners: { id: string; name: string; referralCode: string }[];
}) {
  return (
    <FilterBar
      fields={[
        {
          kind: "select",
          name: "status",
          label: "Статус",
          defaultValue: status,
          options: [
            { value: "", label: "Все" },
            ...Object.entries(CLAIM_STATUS_RU).map(([k, v]) => ({ value: k, label: v })),
          ],
        },
        {
          kind: "select",
          name: "partnerId",
          label: "Партнёр",
          defaultValue: partnerId,
          options: [
            { value: "", label: "Все" },
            ...partners.map((p) => ({
              value: p.id,
              label: `${p.name} (${p.referralCode})`,
            })),
          ],
        },
        { kind: "date", name: "from", label: "С", defaultValue: from },
        { kind: "date", name: "to", label: "По", defaultValue: to },
      ]}
    />
  );
}
