"use client";

import { useEffect, useRef, useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import { BUNDLES, KASPI_STORE_SEARCH } from "@/lib/catalog";
import type { LandingKey } from "@/lib/i18n/messages";

export function BundlesSection({ refCode }: { refCode?: string }) {
  const { lt, locale } = useStoreT();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const refQ = refCode ? `?ref=${encodeURIComponent(refCode)}` : "";

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    function onScroll() {
      if (!el) return;
      if (el.scrollWidth <= el.clientWidth + 8) return;
      const cards = [...el.querySelectorAll<HTMLElement>(".sf-bundle")];
      if (!cards.length) return;
      const left = el.scrollLeft;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft - left);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActive(best);
    }
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  function kaspiHref(b: (typeof BUNDLES)[number]) {
    if (b.kaspiSearch) return KASPI_STORE_SEARCH;
    if (b.kaspiSlug) return `/go/kaspi/${b.kaspiSlug}${refQ}`;
    return KASPI_STORE_SEARCH;
  }

  return (
    <section className="sf-section" id="bundles">
      <div className="sf-container">
        <p className="sf-kicker">{lt("bun_kicker")}</p>
        <h2 className="sf-title">{lt("bun_title")}</h2>
        <p className="sf-note">{lt("bun_note")}</p>

        <div className="sf-bundles" ref={trackRef}>
          {BUNDLES.map((b) => (
            <article
              key={b.id}
              className={`sf-bundle ${b.flagship ? "sf-bundle--flagship" : ""}`}
            >
              <div className="sf-bundle__badge">{lt(b.badgeKey as LandingKey)}</div>
              <h3 className="sf-bundle__title">{lt(b.titleKey as LandingKey)}</h3>
              <p className="sf-bundle__sub">{lt(b.subKey as LandingKey)}</p>
              <ul className="sf-bundle__list">
                {b.itemsKeys.map((k) => (
                  <li key={k}>{lt(k as LandingKey)}</li>
                ))}
              </ul>
              <div className="sf-bundle__pricing">
                <div>
                  <span className="sf-old">{b.oldPrice.toLocaleString(dateLocale)} ₸</span>
                  <strong className="sf-new">{b.newPrice.toLocaleString(dateLocale)} ₸</strong>
                </div>
                <span className="sf-save">
                  {locale === "kk" ? "Үнем" : "Выгода"} {b.save.toLocaleString(dateLocale)} ₸
                </span>
              </div>
              <a
                href={kaspiHref(b)}
                target="_blank"
                rel="noopener noreferrer"
                className="sf-btn sf-btn--secondary sf-btn--block sf-bundle__cta"
              >
                {lt("order_kaspi")}
              </a>
            </article>
          ))}
        </div>
        <div className="sf-bundles-dots">
          {BUNDLES.map((b, i) => (
            <button
              key={b.id}
              type="button"
              className={i === active ? "is-active" : ""}
              aria-label={lt(b.titleKey as LandingKey)}
              aria-current={i === active ? "true" : undefined}
              onClick={() => {
                const el = trackRef.current?.querySelectorAll<HTMLElement>(".sf-bundle")[i];
                el?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
