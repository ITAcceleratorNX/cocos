"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/components/I18nProvider";

export function SiteHeader({
  compact = false,
  authed = false,
}: {
  compact?: boolean;
  authed?: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!accountRef.current?.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAccountOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="site-header" data-compact={compact || undefined}>
      <div className="container header-inner">
        <Link
          href="/"
          className="brand"
          onClick={() => {
            setOpen(false);
            setAccountOpen(false);
          }}
        >
          <span className="brand-flower" aria-hidden>
            ✿
          </span>
          <span className="brand-mark">CoCo’s</span>
          <span className="brand-tag">{t("brand_tag")}</span>
        </Link>

        <nav className="header-nav desktop-nav" aria-label={t("nav_catalog")}>
          <LanguageSwitcher />
          <Link href="/#catalog">{t("nav_catalog")}</Link>
          {authed ? (
            <Link href="/cabinet" className="btn btn-primary btn-sm">
              {t("nav_cabinet")}
            </Link>
          ) : (
            <div className="header-account" ref={accountRef}>
              <button
                type="button"
                className="btn btn-primary btn-sm header-account__trigger"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((v) => !v)}
              >
                {t("nav_register")}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {accountOpen && (
                <div className="header-account__menu" role="menu">
                  <Link
                    href="/cabinet/login"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                  >
                    {t("nav_login")}
                  </Link>
                  <Link
                    href="/partner"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                  >
                    {t("nav_register")}
                  </Link>
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="header-mobile-tools">
          <LanguageSwitcher className="lang-switch--compact" />
          <button
            type="button"
            className="burger"
            aria-label={open ? t("nav_close_menu") : t("nav_open_menu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-nav container" aria-label={t("nav_open_menu")}>
          <Link href="/#catalog" onClick={() => setOpen(false)}>
            {t("nav_catalog")}
          </Link>
          {authed ? (
            <Link
              href="/cabinet"
              className="btn btn-primary btn-block"
              style={{ marginTop: 8 }}
              onClick={() => setOpen(false)}
            >
              {t("nav_cabinet")}
            </Link>
          ) : (
            <div className="mobile-account">
              <p className="mobile-account__label">{t("nav_account")}</p>
              <Link href="/cabinet/login" onClick={() => setOpen(false)}>
                {t("nav_login")}
              </Link>
              <Link
                href="/partner"
                className="btn btn-primary btn-block"
                style={{ marginTop: 8 }}
                onClick={() => setOpen(false)}
              >
                {t("nav_register")}
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
