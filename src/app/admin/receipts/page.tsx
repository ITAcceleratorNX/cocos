import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CLAIM_STATUS_RU, OCR_STATUS_RU } from "@/lib/receipts/labels";
import { parseDateRange } from "@/lib/referral";
import { ReceiptFilters } from "./ReceiptFilters";

export default async function AdminReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; partnerId?: string; from?: string; to?: string }>;
}) {
  if (!(await getAdminSession())) redirect("/cabinet/login");
  const sp = await searchParams;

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
        <h1 className="page-title">Подтверждение покупок</h1>
        <p className="muted">Чеки партнёров · OCR + ручная проверка</p>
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
                <th>Дата</th>
                <th>Партнёр</th>
                <th>Товар</th>
                <th>Сумма</th>
                <th>CoCo’s</th>
                <th>Статус</th>
                <th>OCR</th>
                <th>Бонус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>{c.createdAt.toLocaleString("ru-KZ")}</td>
                  <td>
                    {c.partner.name}
                    <div className="muted">
                      <code>{c.partner.referralCode}</code>
                    </div>
                  </td>
                  <td>{c.product?.name || "—"}</td>
                  <td>{c.totalKzt != null ? `${c.totalKzt} ₸` : "—"}</td>
                  <td>{c.cocoTotalKzt != null ? `${c.cocoTotalKzt} ₸` : "—"}</td>
                  <td>
                    {CLAIM_STATUS_RU[c.status] || c.status}
                    {c.duplicateWarning && (
                      <div className="form-error" style={{ margin: 0, fontSize: "0.75rem" }}>
                        дубль?
                      </div>
                    )}
                  </td>
                  <td>{OCR_STATUS_RU[c.ocrStatus] || c.ocrStatus}</td>
                  <td>
                    {c.bonusLedger ? `+${c.bonusLedger.amountKzt} ₸` : "—"}
                  </td>
                  <td>
                    <Link href={`/admin/receipts/${c.id}`} className="btn btn-ghost btn-sm">
                      Открыть
                    </Link>
                  </td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={9} className="muted">
                    Заявок пока нет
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
