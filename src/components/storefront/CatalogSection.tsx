"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import {
  CATALOG_LINES,
  OUT_OF_STOCK,
  type CatalogFilter,
  type LineTone,
} from "@/lib/catalog";
import type { LandingKey } from "@/lib/i18n/messages";

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  priceKzt: number;
  imageUrl: string | null;
};

const FILTERS: { id: CatalogFilter; labelRu: string; labelKk: string }[] = [
  { id: "all", labelRu: "Все", labelKk: "Барлығы" },
  { id: "rodd", labelRu: "В роддом", labelKk: "Перзентханаға" },
  { id: "night", labelRu: "Ночные", labelKk: "Түнгі" },
  { id: "day", labelRu: "Дневные", labelKk: "Күндізгі" },
  { id: "daily", labelRu: "Ежедневные", labelKk: "Күнделікті" },
];

function toneClass(tone: LineTone) {
  if (tone === "night") return "sf-card--night";
  if (tone === "day") return "sf-card--day";
  if (tone === "daily") return "sf-card--daily";
  return "";
}

export function CatalogSection({
  products,
  refCode,
}: {
  products: CatalogProduct[];
  refCode?: string;
}) {
  const { lt, locale } = useStoreT();
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";
  const refQ = refCode ? `?ref=${encodeURIComponent(refCode)}` : "";

  const cards = useMemo(() => {
    if (filter === "all") {
      return CATALOG_LINES.map((line) => {
        const p = bySlug.get(line.primarySlug);
        return p
          ? {
              key: line.id,
              product: p,
              tone: line.tone,
              title: lt(line.titleKey as LandingKey),
              chip: lt(line.chipKey as LandingKey),
              desc: lt(line.descKey as LandingKey),
            }
          : null;
      }).filter(Boolean);
    }
    const line = CATALOG_LINES.find((l) => l.filter === filter);
    if (!line) return [];
    return line.variantSlugs
      .map((slug) => {
        const p = bySlug.get(slug);
        if (!p) return null;
        return {
          key: slug,
          product: p,
          tone: line.tone,
          title: p.name,
          chip: lt(line.chipKey as LandingKey),
          desc: lt(line.descKey as LandingKey),
        };
      })
      .filter(Boolean);
  }, [filter, bySlug, lt]);

  return (
    <section className="sf-section" id="catalog">
      <div className="sf-container">
        <div className="sf-catalog-head">
          <h2 className="sf-title">{lt("cat_title")}</h2>
          <div className="sf-filters" role="group" aria-label={lt("cat_filter_aria")}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`sf-filter ${filter === f.id ? "is-active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {locale === "kk" ? f.labelKk : f.labelRu}
              </button>
            ))}
          </div>
        </div>

        <div className="sf-catalog-grid">
          {cards.map((c) => {
            if (!c) return null;
            const oos = OUT_OF_STOCK.has(c.product.slug);
            const kaspiHref = `/go/kaspi/${c.product.slug}${refQ}`;
            const productHref = `/product/${c.product.slug}${refQ}`;

            return (
              <article
                key={c.key}
                className={`sf-card ${filter === "all" ? "" : toneClass(c.tone)}`}
              >
                <Link href={productHref} className="sf-card__media" tabIndex={-1}>
                  <span className={`sf-card__chip sf-card__chip--${c.tone}`}>{c.chip}</span>
                  {c.product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.product.imageUrl} alt="" />
                  ) : null}
                </Link>
                <div className="sf-card__body">
                  <Link href={productHref} className="sf-card__link">
                    <h3 className="sf-card__title">{c.title}</h3>
                    <p className="sf-card__desc">{c.desc}</p>
                  </Link>
                  <div className="sf-card__footer">
                    <div className="sf-card__price">
                      {oos ? (
                        <strong className="sf-oos">
                          {locale === "kk" ? "Қолда жоқ" : "Нет в наличии"}
                        </strong>
                      ) : (
                        <strong>
                          {filter === "all" && c.key !== "rodd" ? "от " : ""}
                          {c.product.priceKzt.toLocaleString(dateLocale)} ₸
                        </strong>
                      )}
                    </div>
                    <a
                      className="sf-card__kaspi"
                      href={kaspiHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {locale === "kk" ? "Kaspi" : "На Kaspi"}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
