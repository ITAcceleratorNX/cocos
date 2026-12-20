"use client";

import { useI18n } from "@/components/I18nProvider";

export function AdminLogoutButton() {
  const { t } = useI18n();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/cabinet/login";
  }

  return (
    <button type="button" className="admin-navbar__logout" onClick={logout}>
      {t("admin_logout")}
    </button>
  );
}
