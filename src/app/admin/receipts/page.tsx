import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { claimStatusLabel, ocrStatusLabel } from "@/lib/receipts/labels";
import { parseDateRange } from "@/lib/referral";
import { createTranslator } from "@/lib/i18n";
import { ReceiptFilters } from "./ReceiptFilters";

export default async function AdminReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; partnerId?: string; from?: string; to?: string }>;
}) {
  if (!(await getAdminSession())) redirect("/cabinet/login");
  const sp = await searchParams;
  const { t, locale } = await createTranslator();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";

  const partners = await prisma.partner.findMany({ orderBy: { name: "asc" } });
  const createdAt = parseDateRange(sp.from, sp.to);
  const claims = await prisma.receiptClaim.findMany({
    where: {
      ...(sp.status ? { status: sp.status as never } : {}),
      ...(sp.partnerId ? { partnerId: sp.partnerId } : {}),
      ...(createdAt ? { createdAt } : {}),
    },
    include: {
      partner: { select: { name: true, referralCode: true } },
      product: { select: { name: true } },
      bonusLedger: { select: { amountKzt: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="container page-stack" style={{ paddingTop: "1.5rem" }}>
      <div>
        <h1 className="page-title">{t("admin_receipts_title")}</h1>
        <p className="muted">{t("admin_receipts_sub")}</p>
      </div>

      <section className="panel">
        <ReceiptFilters
          status={sp.status || ""}
          partnerId={sp.partnerId || ""}
          from={sp.from || ""}
          to={sp.to || ""}
          partners={partners.map((p) => ({
            id: p.id,
            name: p.name,
            referralCode: p.referralCode,
          }))}
        />
      </section>

      <section className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("cabinet_col_date")}</th>
                <th>{t("admin_filter_partner")}</th>
                <th>{t("cabinet_col_product")}</th>
                <th>{t("receipts_col_sum")}</th>
                <th>CoCo’s</th>
                <th>{t("receipts_col_status")}</th>
                <th>{t("receipts_col_ocr")}</th>
                <th>{t("receipts_col_bonus")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>{c.createdAt.toLocaleString(dateLocale)}</td>
                  <td>
                    {c.partner.name}
                    <div className="muted">
                      <code>{c.partner.referralCode}</code>
                    </div>
                  </td>
                  <td>{c.product?.name || t("receipts_none")}</td>
                  <td>{c.totalKzt != null ? `${c.totalKzt} ₸` : t("receipts_none")}</td>
                  <td>{c.cocoTotalKzt != null ? `${c.cocoTotalKzt} ₸` : t("receipts_none")}</td>
                  <td>
                    {claimStatusLabel(c.status, locale)}
                    {c.duplicateWarning && (
                      <div className="form-error" style={{ margin: 0, fontSize: "0.75rem" }}>
                        {t("receipts_dup_hint")}
                      </div>
                    )}
                  </td>
                  <td>{ocrStatusLabel(c.ocrStatus, locale)}</td>
                  <td>{c.bonusLedger ? `+${c.bonusLedger.amountKzt} ₸` : t("receipts_none")}</td>
                  <td>
                    <Link href={`/admin/receipts/${c.id}`} className="btn btn-ghost btn-sm">
                      {t("admin_open")}
                    </Link>
                  </td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={9} className="muted">
                    {t("admin_no_claims")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
