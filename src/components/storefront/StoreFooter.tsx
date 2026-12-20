"use client";

import Link from "next/link";
import { useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import { WholesaleModal } from "@/components/storefront/WholesaleModal";
import { INSTAGRAM_URL, KASPI_STORE_SEARCH } from "@/lib/catalog";

export function StoreFooter() {
  const { lt } = useStoreT();
  const [wholesaleOpen, setWholesaleOpen] = useState(false);
  const [taglineMain, taglineSub] = lt("foot_tagline").split(/<br\s*\/?>/i);

  return (
    <>
      <div className="sf-container sf-footer-wrap">
        <footer className="sf-footer" id="where-to-buy">
          <div className="sf-footer__grid">
            <div>
              <Link href="/#top" className="sf-logo" aria-label="CoCo’s">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/storefront/logo-coco.png"
                  alt="CoCo’s"
                  className="sf-logo__img"
                  width={148}
                  height={40}
                />
              </Link>
              <p className="sf-footer__tag">
                {taglineMain}
                {taglineSub ? (
                  <>
                    <br />
                    {taglineSub}
                  </>
                ) : null}
              </p>
              <div className="sf-footer__cta">
                <a
                  href={KASPI_STORE_SEARCH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sf-btn sf-btn--primary"
                >
                  {lt("buy_kaspi_shop")}
                </a>
                <Link href="/partner" className="sf-btn sf-btn--secondary">
                  {lt("become_partner")}
                </Link>
              </div>
            </div>

            <div>
              <h4>{lt("foot_nav")}</h4>
              <ul>
                <li>
                  <Link href="/#catalog">{lt("foot_nav1")}</Link>
                </li>
                <li>
                  <Link href="/#bundles">{lt("foot_nav2")}</Link>
                </li>
                <li>
                  <Link href="/#comfort">{lt("foot_nav3")}</Link>
                </li>
                <li>
                  <Link href="/#certificates">{lt("foot_nav4")}</Link>
                </li>
                <li>
                  <Link href="/#reviews">{lt("foot_nav5")}</Link>
                </li>
                <li>
                  <Link href="/#faq">{lt("foot_nav6")}</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>{lt("foot_contacts")}</h4>
              <ul>
                <li>
                  <strong>ТОО «CoCo’s»</strong> · ИП «РАХМЕТОВА Г.К.»
                </li>
                <li>г. Алматы, мкр. Айгерим-1, ул. Байтенова, 109</li>
                <li>БИН 210540030008 · Kaspi ID 30450338</li>
                <li>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                    Instagram: @cocos.kaz
                  </a>
                </li>
                <li>
                  <button type="button" className="linkish" onClick={() => setWholesaleOpen(true)}>
                    {lt("foot_opt")}
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <div className="sf-footer__bottom">
            <span>{lt("foot_copy")}</span>
            <span>СГР ЕАЭС · FDA · SGS · CE</span>
          </div>
        </footer>
      </div>
      <WholesaleModal open={wholesaleOpen} onClose={() => setWholesaleOpen(false)} />
    </>
  );
}
