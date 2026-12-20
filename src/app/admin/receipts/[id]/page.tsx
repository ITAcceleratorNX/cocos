import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { claimStatusLabel, ocrStatusLabel } from "@/lib/receipts/labels";
import { createTranslator } from "@/lib/i18n";
import { ClaimActions } from "./ClaimActions";

export default async function AdminReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await getAdminSession())) redirect("/cabinet/login");
  const { id } = await params;
  const { t, locale } = await createTranslator();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";


  const [claim, products] = await Promise.all([
    prisma.receiptClaim.findUnique({
      where: { id },
      include: {
        partner: { select: { id: true, name: true, referralCode: true } },
        product: { select: { id: true, name: true } },
        referralEvent: {
          select: {
            createdAt: true,
            product: { select: { name: true } },
          },
        },
        lineItems: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.product.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  if (!claim) notFound();

  return (
    <main className="container page-stack" style={{ paddingTop: "1.5rem" }}>
      <Link href="/admin/receipts" className="back-link">
        ← К списку чеков
      </Link>

      <section className="card partner-hero">
        <p className="eyebrow">Заявка по чеку</p>
        <h1 className="page-title" style={{ marginTop: "0.35rem" }}>
          {claim.partner.name} · {claim.partner.referralCode}
        </h1>
        <div className="partner-meta">
          <span className="chip">{claimStatusLabel(claim.status, locale)}</span>
          <span className="chip">OCR: {ocrStatusLabel(claim.ocrStatus, locale)}</span>
          {claim.duplicateWarning && (
            <span className="badge badge-warn">{t("receipts_dup_hint")}</span>
          )}
        </div>
        <p className="muted" style={{ marginBottom: 0 }}>
          {t("receipts_product")}: {claim.product?.name || t("receipts_none")}
          {claim.referralEvent && (
            <>
              {" "}
              · Kaspi {claim.referralEvent.createdAt.toLocaleString(dateLocale)}
              {claim.referralEvent.product ? ` (${claim.referralEvent.product.name})` : ""}
            </>
          )}
        </p>

      </section>

      <section className="panel">
        <h2 className="section-title">Оригинал чека</h2>
        <p>
          <a className="btn btn-ghost" href={`/api/receipts/${claim.id}/file`} target="_blank" rel="noreferrer">
            Открыть файл ({claim.fileName})
          </a>
        </p>
        {claim.fileMime.startsWith("image/") && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/receipts/${claim.id}/file`}
            alt="Чек"
            style={{ maxWidth: "100%", borderRadius: 12, border: "1px solid var(--border-subtle)" }}
          />
        )}
        {claim.ocrRawText && (
          <details style={{ marginTop: "0.75rem" }}>
            <summary className="muted">Сырой текст OCR</summary>
            <pre
              style={{
                whiteSpace: "pre-wrap",
                fontSize: "0.8rem",
                maxHeight: 240,
                overflow: "auto",
                background: "var(--surface-2, #efeae2)",
                padding: "0.75rem",
                borderRadius: 8,
              }}
            >
              {claim.ocrRawText}
            </pre>
          </details>
        )}
      </section>

      <section className="panel">
        <h2 className="section-title">Данные и решение</h2>
        <ClaimActions
          claimId={claim.id}
          status={claim.status}
          duplicateWarning={claim.duplicateWarning}
          products={products.map((p) => ({ id: p.id, name: p.name }))}
          initial={{
            receiptNumber: claim.receiptNumber,
            receiptSeller:
              claim.receiptSeller ||
              `${claim.partner.name} (${claim.partner.referralCode})`,
            purchasedAt: claim.purchasedAt?.toISOString() || null,
            totalKzt: claim.totalKzt,
            cocoTotalKzt: claim.cocoTotalKzt,
            lineItems: claim.lineItems.map((l) => ({
              id: l.id,
              name: l.name,
              quantity: l.quantity,
              unitPriceKzt: l.unitPriceKzt,
              lineTotalKzt: l.lineTotalKzt,
              matchedProductId: l.matchedProductId,
              includedInBonus: l.includedInBonus,
            })),
          }}
        />
      </section>
    </main>
  );
}
