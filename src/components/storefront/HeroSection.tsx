"use client";

import { useStoreT } from "@/components/storefront/useStoreT";

export function HeroSection({ refCode }: { refCode?: string }) {
  const { lt } = useStoreT();
  const postpartumKaspi = `/go/kaspi/panties-postpartum${
    refCode ? `?ref=${encodeURIComponent(refCode)}` : ""
  }`;

  return (
    <section className="sf-container" id="top">
      <div className="sf-hero-panel">
        <div className="sf-hero-panel__copy">
          <h1 className="sf-hero__title">
            {lt("hero_title")}
            <span>{lt("hero_title_span")}</span>
          </h1>
          <p className="sf-hero__sub">{lt("hero_sub")}</p>
          <div className="sf-hero__cta-row">
            <a
              href={postpartumKaspi}
              target="_blank"
              rel="noopener noreferrer"
              className="sf-btn sf-btn--primary sf-btn--lg"
            >
              {lt("order_kaspi")}
            </a>
            <div className="sf-hero__rating" aria-label={lt("hero_stats_aria")}>
              <strong>5.0 ★★★★★</strong>
              <span>{lt("hero_stat1_l")}</span>
            </div>
          </div>
        </div>

        <div className="sf-hero-panel__visual">
          <div className="sf-hero-panel__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/storefront/hero-lifestyle.png"
              alt=""
              className="sf-hero-panel__lifestyle"
            />
          </div>
          <div className="sf-hero__badge">
            <span>{lt("hero_badge_flag")}</span>
            <strong>{lt("hero_badge_flag_p")}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
