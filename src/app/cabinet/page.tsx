import { redirect } from "next/navigation";
import Link from "next/link";
import { getPartnerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { getAppUrl } from "@/lib/settings";
import { referralStats } from "@/lib/referral";
import { createTranslator } from "@/lib/i18n";
import { CabinetActions } from "./CabinetActions";
import { ProfileForm } from "./ProfileForm";
import { CopyLinkButton } from "./CopyLinkButton";
import { ReceiptPanel } from "./ReceiptPanel";

export default async function CabinetPage() {
  const session = await getPartnerSession();
  if (!session) redirect("/cabinet/login");

  const partner = session.partner;
  if (partner.status !== "APPROVED") redirect("/cabinet/login");
  const appUrl = getAppUrl();
  const { t, locale } = await createTranslator();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";

  const [stats, products, bonuses, byProduct, kaspiEvents, notifications] = await Promise.all([
    referralStats({ partnerId: partner.id }),
    prisma.product.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.bonusLedger.findMany({
      where: { partnerId: partner.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.referralEvent.groupBy({
      by: ["productId", "type"],
      where: { partnerId: partner.id },
      _count: { _all: true },
    }),
    prisma.referralEvent.findMany({
      where: { partnerId: partner.id, type: "KASPI_CLICK" },
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.notification.findMany({
      where: { partnerId: partner.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const eventOpts = kaspiEvents.map((e) => ({
    id: e.id,
    label: `${e.createdAt.toLocaleString(dateLocale)}${e.product ? ` · ${e.product.name}` : ""}`,
  }));

  return (
    <>
      <SiteHeader />
      <main className="container page-stack">
        <section className="card partner-hero">
          <p className="eyebrow">{t("cabinet_eyebrow")}</p>
          <h1 className="page-title" style={{ marginTop: "0.35rem" }}>
            {t("cabinet_hello")} {partner.name}
          </h1>
          <div className="partner-meta">
            <span className="chip">ID {partner.referralCode}</span>
            <span className="badge badge-ok">{t("cabinet_active")}</span>
          </div>
          <CabinetActions
            link={`${appUrl}/product/${products[0]?.slug || "panties-postpartum"}?ref=${partner.referralCode}`}
          />
        </section>

        <section className="stats-grid">
          {[
            [t("cabinet_stat_opens"), stats.opens],
            [t("cabinet_stat_unique"), stats.uniqueOpens],
            [t("cabinet_stat_repeat"), stats.repeatOpens],
            [t("cabinet_stat_kaspi"), stats.kaspiClicks],
            [t("cabinet_stat_bonus"), partner.bonusBalance],
          ].map(([label, value]) => (
            <div key={String(label)} className="card stat-card">
              <div className="muted" style={{ fontSize: "0.8rem" }}>
                {label}
              </div>
              <div className="stat-value">{value}</div>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2 className="section-title">{t("cabinet_links_title")}</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            {t("cabinet_links_hint")}
          </p>
          <div className="product-links">
            {products.map((p) => {
              const url = `${appUrl}/product/${p.slug}?ref=${partner.referralCode}`;
              return (
                <div key={p.id} className="link-row">
                  <div className="link-row__product">
                    <div className="link-row__thumb" aria-hidden={!p.imageUrl}>
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt="" />
                      ) : (
                        <span className="link-row__thumb-fallback">{p.name.slice(0, 1)}</span>
                      )}
                    </div>
                    <div className="link-row__meta">
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{p.name}</div>
                      <div className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>
                        {p.priceKzt.toLocaleString(dateLocale)} ₸
                      </div>
                      <code className="break-all" style={{ fontSize: "0.75rem" }}>
                        {url}
                      </code>
                    </div>
                  </div>
                  <CopyLinkButton value={url} />
                </div>
              );
            })}
          </div>
        </section>

        <ReceiptPanel products={products.map((p) => ({ id: p.id, name: p.name }))} events={eventOpts} />

        {notifications.length > 0 && (
          <section className="panel">
            <h2 className="section-title">{t("cabinet_notifications")}</h2>
            <ul className="muted" style={{ margin: 0, paddingLeft: "1.1rem" }}>
              {notifications.map((n) => (
                <li key={n.id} style={{ marginBottom: "0.45rem" }}>
                  <strong style={{ color: "var(--text)" }}>{n.title}</strong> — {n.body}
                  <span style={{ display: "block", fontSize: "0.8rem" }}>
                    {n.createdAt.toLocaleString(dateLocale)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="panel">
          <h2 className="section-title">{t("cabinet_by_product")}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t("cabinet_col_product")}</th>
                  <th>{t("cabinet_col_opens")}</th>
                  <th>{t("cabinet_col_kaspi")}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const opens = byProduct
                    .filter((r) => r.productId === p.id && r.type === "OPEN")
                    .reduce((s, r) => s + r._count._all, 0);
                  const kaspi = byProduct
                    .filter((r) => r.productId === p.id && r.type === "KASPI_CLICK")
                    .reduce((s, r) => s + r._count._all, 0);
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{opens}</td>
                      <td>{kaspi}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <h2 className="section-title">{t("cabinet_bonus_history")}</h2>
          {bonuses.length === 0 ? (
            <p className="muted">{t("cabinet_bonus_empty")}</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t("cabinet_col_date")}</th>
                    <th>{t("cabinet_col_amount")}</th>
                    <th>{t("cabinet_col_type")}</th>
                    <th>{t("cabinet_col_comment")}</th>
                  </tr>
                </thead>
                <tbody>
                  {bonuses.map((b) => (
                    <tr key={b.id}>
                      <td>{b.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
                      <td>
                        {b.amountKzt > 0 ? "+" : ""}
                        {b.amountKzt.toLocaleString(dateLocale)} ₸
                      </td>
                      <td>{b.kind}</td>
                      <td>{b.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <h2 className="section-title">{t("cabinet_profile")}</h2>
          <ProfileForm
            bio={partner.bio || ""}
            iin={partner.iin || ""}
            payoutRequisites={partner.payoutRequisites || ""}
          />
          <p className="muted" style={{ marginTop: "1rem" }}>
            <Link href="/">{t("back_home")}</Link>
          </p>
        </section>
      </main>
    </>
  );
}
