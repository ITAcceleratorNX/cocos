"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/components/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const links: { href: string; labelKey: MessageKey; exact?: boolean }[] = [
  { href: "/admin", labelKey: "admin_nav_dashboard", exact: true },
  { href: "/admin/clients", labelKey: "admin_nav_clients" },
  { href: "/admin/analytics", labelKey: "admin_nav_analytics" },
  { href: "/admin/products", labelKey: "admin_nav_products" },
  { href: "/admin/partners", labelKey: "admin_nav_partners" },
  { href: "/admin/orders", labelKey: "admin_nav_orders" },
  { href: "/admin/receipts", labelKey: "admin_nav_receipts" },
  { href: "/admin/payouts", labelKey: "admin_nav_payouts" },
];

export function AdminNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__inner">
        <Link href="/admin" className="admin-navbar__brand">
          <span className="brand-flower" aria-hidden>
            ✿
          </span>
          <span className="admin-navbar__brand-text">
            CoCo’s <span>{t("admin_brand")}</span>
          </span>
        </Link>

        <nav className="admin-navbar__nav" aria-label={t("admin_brand")}>
          {links.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`admin-navbar__link ${active ? "is-active" : ""}`}
              >
                {t(l.labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="admin-navbar__actions">
          <LanguageSwitcher className="lang-switch--compact" />
          <Link href="/" className="admin-navbar__site">
            {t("admin_to_site")}
          </Link>
          <AdminLogoutButton />
        </div>
      </div>
    </header>
  );
}
