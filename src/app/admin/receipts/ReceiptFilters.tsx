"use client";

import { FilterBar } from "@/components/ui/FilterBar";
import { useI18n } from "@/components/I18nProvider";
import { claimStatusLabel } from "@/lib/receipts/labels";

const STATUSES = ["UNDER_REVIEW", "CONFIRMED", "BONUS_PAID", "REJECTED"] as const;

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
  const { t, locale } = useI18n();

  return (
    <FilterBar
      fields={[
        {
          kind: "select",
          name: "status",
          label: t("admin_filter_status"),
          defaultValue: status,
          options: [
            { value: "", label: t("all") },
            ...STATUSES.map((k) => ({ value: k, label: claimStatusLabel(k, locale) })),
          ],
        },
        {
          kind: "select",
          name: "partnerId",
          label: t("admin_filter_partner"),
          defaultValue: partnerId,
          options: [
            { value: "", label: t("all") },
            ...partners.map((p) => ({
              value: p.id,
              label: `${p.name} (${p.referralCode})`,
            })),
          ],
        },
        { kind: "date", name: "from", label: t("admin_filter_from"), defaultValue: from },
        { kind: "date", name: "to", label: t("admin_filter_to"), defaultValue: to },
      ]}
    />
  );
}
