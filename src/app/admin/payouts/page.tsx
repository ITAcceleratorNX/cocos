import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PayPartnerButton } from "./PayPartnerButton";

export default async function AdminPayoutsPage() {
  if (!(await getAdminSession())) redirect("/cabinet/login");

  const [toPay, recentPayouts] = await Promise.all([
    prisma.partner.findMany({
      where: { status: "APPROVED", bonusBalance: { gt: 0 } },
      orderBy: { bonusBalance: "desc" },
      include: {
        receiptClaims: {
          where: { status: "BONUS_PAID", bonusLedgerId: { not: null } },
          include: {
            product: { select: { name: true } },
            bonusLedger: { select: { amountKzt: true, createdAt: true, comment: true } },
          },
          orderBy: { reviewedAt: "desc" },
          take: 20,
        },
        bonusLedger: {
          where: { kind: "CREDIT" },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),

    prisma.bonusLedger.findMany({
      where: { kind: "PAYOUT" },
      include: { partner: { select: { id: true, name: true, referralCode: true } } },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const total = toPay.reduce((s, p) => s + p.bonusBalance, 0);

  return (
    <main className="page-stack">
      <div className="admin-page-head">
        <div>
          <h1 className="page-title">Выплаты</h1>
          <p className="muted" style={{ margin: 0 }}>
            К выплате по бонусам: <strong>{total.toLocaleString("ru-KZ")} ₸</strong>
            <span> · по чекам и ручным начислениям</span>
          </p>
        </div>
        <div className="admin-actions">
          <a className="btn btn-primary btn-sm" href="/api/admin/export/payouts">
            Скачать Excel
          </a>
        </div>
      </div>

      <section className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <div className="admin-table-wrap" style={{ margin: 0, boxShadow: "none", border: 0 }}>
          {toPay.length === 0 ? (
            <div className="admin-empty">
              Пока нечего выплачивать. Сначала подтвердите чек и начислите бонус
              (или сделайте начисление в карточке клиента).
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Партнёр</th>
                  <th>За что начислено</th>
                  <th>Реквизиты</th>
                  <th>Баланс ₸</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {toPay.map((p) => {
                  const receiptLines = p.receiptClaims.map((c) => ({
                    key: c.id,
                    product: c.product?.name || "Товар не указан",
                    amount: c.bonusLedger?.amountKzt ?? 0,
                    when: c.bonusLedger?.createdAt || c.reviewedAt || c.createdAt,
                    href: `/admin/receipts/${c.id}`,
                  }));
                  const receiptLedgerIds = new Set(
                    p.receiptClaims.map((c) => c.bonusLedgerId).filter(Boolean),
                  );
                  const manualLines = p.bonusLedger
                    .filter((b) => !receiptLedgerIds.has(b.id))
                    .map((b) => ({
                      key: b.id,
                      product: b.comment || "Ручное начисление",
                      amount: b.amountKzt,
                      when: b.createdAt,
                      href: `/admin/clients/${p.id}` as string | null,
                    }));
                  const lines = [...receiptLines, ...manualLines].sort(
                    (a, b) => b.when.getTime() - a.when.getTime(),
                  );

                  return (
                    <tr key={p.id}>
                      <td>
                        <Link href={`/admin/clients/${p.id}`}>
                          <strong>{p.name}</strong>
                        </Link>
                        <div className="muted" style={{ fontSize: "0.8rem" }}>
                          <code>{p.referralCode}</code>
                        </div>
                        <div className="muted" style={{ fontSize: "0.8rem" }}>
                          {p.phone}
                          {p.iin ? ` · ИИН ${p.iin}` : ""}
                        </div>
                      </td>
                      <td style={{ minWidth: 220 }}>
                        {lines.length === 0 ? (
                          <span className="muted">Нет детализации</span>
                        ) : (
                          <ul className="payout-breakdown">
                            {lines.map((l) => (
                              <li key={l.key}>
                                <div className="payout-breakdown__row">
                                  {l.href ? (
                                    <Link href={l.href}>{l.product}</Link>
                                  ) : (
                                    <span>{l.product}</span>
                                  )}
                                  <strong>+{l.amount.toLocaleString("ru-KZ")} ₸</strong>
                                </div>
                                <div className="muted" style={{ fontSize: "0.75rem" }}>
                                  {l.when.toLocaleString("ru-KZ")}
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td style={{ maxWidth: 200 }}>
                        <span className="muted" style={{ fontSize: "0.85rem" }}>
                          {p.payoutRequisites || "—"}
                        </span>
                      </td>
                      <td>
                        <strong>{p.bonusBalance.toLocaleString("ru-KZ")}</strong>
                      </td>
                      <td>
                        <PayPartnerButton
                          partnerId={p.id}
                          amountKzt={p.bonusBalance}
                          partnerName={p.name}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">История выплат</h2>
        {recentPayouts.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Выплат ещё не было
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Партнёр</th>
                  <th>Сумма</th>
                  <th>Комментарий</th>
                </tr>
              </thead>
              <tbody>
                {recentPayouts.map((b) => (
                  <tr key={b.id}>
                    <td>{b.createdAt.toLocaleString("ru-KZ")}</td>
                    <td>
                      {b.partner.name}{" "}
                      <code className="muted">{b.partner.referralCode}</code>
                    </td>
                    <td>{Math.abs(b.amountKzt).toLocaleString("ru-KZ")} ₸</td>
                    <td>{b.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
