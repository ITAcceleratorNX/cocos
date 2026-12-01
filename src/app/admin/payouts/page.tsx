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
            <span> · без Kaspi API — баланс после чеков и ручных начислений</span>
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
                  <th>Телефон</th>
                  <th>ИИН</th>
                  <th>Реквизиты</th>
                  <th>Баланс ₸</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {toPay.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/clients/${p.id}`}>
                        <strong>{p.name}</strong>
                      </Link>
                      <div className="muted" style={{ fontSize: "0.8rem" }}>
                        <code>{p.referralCode}</code>
                      </div>
                    </td>
                    <td>{p.phone}</td>
                    <td>{p.iin || "—"}</td>
                    <td style={{ maxWidth: 220 }}>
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
                ))}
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
