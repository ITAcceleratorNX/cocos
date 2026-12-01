import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseDateRange, referralStats } from "@/lib/referral";
import { FilterBar } from "@/components/ui/FilterBar";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; partnerId?: string; productId?: string }>;
}) {
  if (!(await getAdminSession())) redirect("/cabinet/login");
  const sp = await searchParams;
  const createdAt = parseDateRange(sp.from, sp.to);

  const [clients, products, stats, top] = await Promise.all([
    prisma.partner.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    referralStats({
      partnerId: sp.partnerId,
      productId: sp.productId,
      from: sp.from,
      to: sp.to,
    }),
    prisma.referralEvent.groupBy({
      by: ["partnerId"],
      where: {
        type: "KASPI_CLICK",
        ...(createdAt ? { createdAt } : {}),
        ...(sp.productId ? { productId: sp.productId } : {}),
      },
      _count: { _all: true },
      orderBy: { _count: { partnerId: "desc" } },
      take: 15,
    }),
  ]);

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  return (
    <main className="container page-stack" style={{ paddingTop: "1.5rem" }}>
      <div>
        <h1 className="page-title">Аналитика</h1>
        <p className="muted">Открытия ссылок и переходы в Kaspi по фильтрам</p>
      </div>

      <section className="panel">
        <FilterBar
          fields={[
            { kind: "date", name: "from", label: "С", defaultValue: sp.from || "" },
            { kind: "date", name: "to", label: "По", defaultValue: sp.to || "" },
            {
              kind: "select",
              name: "partnerId",
              label: "Клиент",
              defaultValue: sp.partnerId || "",
              options: [
                { value: "", label: "Все" },
                ...clients.map((c) => ({
                  value: c.id,
                  label: `${c.name} (${c.referralCode})`,
                })),
              ],
            },
            {
              kind: "select",
              name: "productId",
              label: "Товар",
              defaultValue: sp.productId || "",
              options: [
                { value: "", label: "Все" },
                ...products.map((p) => ({ value: p.id, label: p.name })),
              ],
            },
          ]}
        />
      </section>

      <section className="stats-grid">
        {[
          ["Открытия", stats.opens],
          ["Уникальные", stats.uniqueOpens],
          ["Повторные", stats.repeatOpens],
          ["Переходы Kaspi", stats.kaspiClicks],
        ].map(([l, v]) => (
          <div key={String(l)} className="card stat-card">
            <div className="muted" style={{ fontSize: "0.8rem" }}>
              {l}
            </div>
            <div className="stat-value">{v}</div>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2 className="section-title">Топ по переходам в Kaspi</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Клиент</th>
                <th>Ref</th>
                <th>Kaspi</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {top.map((row) => {
                const c = clientMap[row.partnerId];
                return (
                  <tr key={row.partnerId}>
                    <td>{c?.name || row.partnerId}</td>
                    <td>
                      <code>{c?.referralCode}</code>
                    </td>
                    <td>{row._count._all}</td>
                    <td>
                      <div className="admin-row-actions">
                        <Link href={`/admin/clients/${row.partnerId}`} className="btn btn-ghost btn-sm">
                          Карточка
                        </Link>
                        <Link
                          href={`/admin/clients/${row.partnerId}#events`}
                          className="btn btn-ghost btn-sm"
                        >
                          Действия
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
