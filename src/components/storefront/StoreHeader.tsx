"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useStoreT } from "@/components/storefront/useStoreT";
import { INSTAGRAM_URL, KASPI_STORE_SEARCH } from "@/lib/catalog";

export function StoreHeader({ authed = false }: { authed?: boolean }) {
  const { lt, t } = useStoreT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="sf-header-wrap">
      <header className="sf-header">
        <div className="sf-header__left">
          <a
            className="sf-ig sf-header__desktop-only"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
            </svg>
          </a>
          <nav className="sf-header__nav" aria-label={lt("nav_aria")}>
            <Link href="/#catalog">{lt("nav_catalog")}</Link>
            <Link href="/#bundles">{lt("nav_bundles")}</Link>
            <Link href="/#comfort">{lt("nav_comfort")}</Link>
          </nav>
        </div>

        <Link href="/#top" className="sf-logo" onClick={() => setOpen(false)} aria-label="CoCo’s">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/storefront/logo-coco.png"
            alt="CoCo’s"
            className="sf-logo__img"
            width={148}
            height={40}
          />
        </Link>

        <div className="sf-header__right">
          <LanguageSwitcher className="lang-switch--compact sf-header__desktop-only" />
          <Link href="/partner" className="sf-link sf-header__desktop-only">
            {lt("become_partner")}
          </Link>
          {authed ? (
            <Link href="/cabinet" className="sf-link">
              {t("nav_cabinet")}
            </Link>
          ) : (
            <Link href="/cabinet/login" className="sf-link">
              {lt("login")}
            </Link>
          )}
          <a
            href={KASPI_STORE_SEARCH}
            target="_blank"
            rel="noopener noreferrer"
            className="sf-btn sf-btn--primary sf-btn--sm sf-header__desktop-only"
          >
            {lt("buy_kaspi")}
          </a>
          <button
            type="button"
            className="sf-burger"
            aria-expanded={open}
            aria-label={open ? t("nav_close_menu") : lt("open_menu")}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {open && (
        <nav className="sf-mobile-menu" aria-label={lt("nav_mobile_aria")}>
          <LanguageSwitcher />
          <Link href="/#catalog" onClick={() => setOpen(false)}>
            {lt("nav_catalog")}
          </Link>
          <Link href="/#bundles" onClick={() => setOpen(false)}>
            {lt("nav_bundles")}
          </Link>
          <Link href="/#comfort" onClick={() => setOpen(false)}>
            {lt("nav_comfort")}
          </Link>
          <Link href="/#reviews" onClick={() => setOpen(false)}>
            {lt("nav_reviews")}
          </Link>
          <Link href="/#faq" onClick={() => setOpen(false)}>
            {lt("nav_faq")}
          </Link>
          {authed ? (
            <Link href="/cabinet" onClick={() => setOpen(false)}>
              {t("nav_cabinet")}
            </Link>
          ) : (
            <>
              <Link href="/cabinet/login" onClick={() => setOpen(false)}>
                {lt("login")}
              </Link>
              <Link href="/partner" onClick={() => setOpen(false)}>
                {lt("register")}
              </Link>
            </>
          )}
          <a
            className="sf-btn sf-btn--primary sf-btn--block"
            href={KASPI_STORE_SEARCH}
            target="_blank"
            rel="noopener noreferrer"
          >
            {lt("buy_kaspi")}
          </a>
        </nav>
      )}
    </div>
  );
}
