"use client";

import Link from "next/link";
import { useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import { KASPI_STORE_SEARCH, OUT_OF_STOCK, PRODUCT_LINES } from "@/lib/catalog";
import type { ReviewDef } from "@/lib/catalog";
import { LAYERS } from "@/lib/layers";

type Variant = {
  slug: string;
  name: string;
  sizeLabel: string;
};

export function ProductDetails({
  product,
  variants,
  reviews,
  kaspiHref,
  refQuery,
}: {
  product: {
    slug: string;
    name: string;
    description: string | null;
    priceKzt: number;
    imageUrl: string | null;
  };
  variants: Variant[];
  reviews: ReviewDef[];
  kaspiHref: string;
  refQuery: string;
}) {
  const { locale, lt } = useStoreT();
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-KZ";
  const meta = PRODUCT_LINES[product.slug];
  const oos = OUT_OF_STOCK.has(product.slug);
  const [panel, setPanel] = useState<"desc" | "specs" | "layers">("desc");
  const hideLayers = Boolean(meta?.hideLayers);

  function toggle(next: "desc" | "specs" | "layers") {
    setPanel((cur) => (cur === next ? cur : next));
  }

  const lineBadge =
    meta?.line === "night"
      ? locale === "kk"
        ? "Түнгі"
        : "Ночные"
      : meta?.line === "day"
        ? locale === "kk"
          ? "Күндізгі"
          : "Дневные"
        : meta?.line === "daily"
          ? locale === "kk"
            ? "Күнделікті"
            : "Ежедневные"
          : locale === "kk"
            ? "Перзентхана"
            : "В роддом";

  const displayTitle =
    meta?.line === "night"
      ? locale === "kk"
        ? "Түнгі Макси"
        : "Ночные Макси"
      : meta?.line === "day"
        ? locale === "kk"
          ? "Күндізгі Cotton"
          : "Дневные Cotton"
        : meta?.line === "daily"
          ? locale === "kk"
            ? "Күнделікті Premium"
            : "Ежедневные Premium"
          : locale === "kk"
            ? "Босанғаннан кейінгі жинақ"
            : "Послеродовой набор";

  return (
    <>
      <div className="sf-pdp__panel">
        <div className="sf-pdp__photo">
          <span className="sf-pdp__badge">{lineBadge}</span>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} />
          ) : null}
        </div>

        <div>
          <h1 className="sf-pdp__title">{displayTitle}</h1>
          <div className="sf-pdp__rating">
            ★ 5.0
            <span>
              · {reviews.length || 3} {locale === "kk" ? "пікір Kaspi-де" : "отзыва на Kaspi"}
            </span>
          </div>

          {variants.length > 1 && (
            <div className="sf-variants" role="group" aria-label="Размер">
              {variants.map((v) => {
                const pack = PRODUCT_LINES[v.slug]?.packLabel || "";
                return (
                  <Link
                    key={v.slug}
                    href={`/product/${v.slug}${refQuery}`}
                    className={`sf-variant ${v.slug === product.slug ? "is-active" : ""}`}
                  >
                    {v.sizeLabel} / {pack}
                  </Link>
                );
              })}
            </div>
          )}

          {oos ? (
            <p className="sf-pdp__price sf-oos">
              {locale === "kk" ? "Қолда жоқ" : "Нет в наличии"}
            </p>
          ) : (
            <p className="sf-pdp__price">{product.priceKzt.toLocaleString(dateLocale)} ₸</p>
          )}

          <a
            href={kaspiHref}
            target="_blank"
            rel="noopener noreferrer"
            className="sf-btn sf-btn--primary"
          >
            {lt("buy_kaspi")}
          </a>

          <div className="sf-accordion">
            <button
              type="button"
              className="sf-acc"
              aria-expanded={panel === "desc"}
              onClick={() => toggle("desc")}
            >
              {locale === "kk" ? "Сипаттама" : "Описание"}
              <span aria-hidden>{panel === "desc" ? "×" : "+"}</span>
            </button>
            {panel === "desc" && (
              <div className="sf-acc__panel">
                {product.description ||
                  (locale === "kk"
                    ? "Премиум мақта төсеніштері CoCo’s."
                    : "Премиальные хлопковые изделия CoCo’s.")}
              </div>
            )}

            <button
              type="button"
              className="sf-acc"
              aria-expanded={panel === "specs"}
              onClick={() => toggle("specs")}
            >
              {locale === "kk" ? "Сипаттамалары" : "Характеристики"}
              <span aria-hidden>{panel === "specs" ? "×" : "+"}</span>
            </button>
            {panel === "specs" && (
              <div className="sf-acc__panel">
                <p>
                  <strong>{locale === "kk" ? "Өлшем және саны" : "Размер и количество"}:</strong>{" "}
                  {meta?.sizeLabel} · {meta?.packLabel}
                </p>
                <p>100% медицинский хлопок · SAP · толщина 1 мм · без хлора и отдушек</p>
              </div>
            )}

            {!hideLayers && (
              <>
                <button
                  type="button"
                  className="sf-acc"
                  aria-expanded={panel === "layers"}
                  onClick={() => toggle("layers")}
                >
                  {locale === "kk" ? "Құрам · 9 қабат" : "Состав · 9 слоёв"}
                  <span aria-hidden>{panel === "layers" ? "×" : "+"}</span>
                </button>
                {panel === "layers" && (
                  <div className="sf-acc__panel">
                    <ol>
                      {LAYERS.map((l) => (
                        <li key={l.id}>{locale === "kk" ? l.titleKk : l.titleRu}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <section className="sf-pdp-reviews">
        <div className="sf-pdp-reviews__head">
          <h2 className="sf-title">{lt("rev_title")}</h2>
          <a
            href={KASPI_STORE_SEARCH}
            target="_blank"
            rel="noopener noreferrer"
            className="sf-btn sf-btn--secondary sf-btn--sm"
          >
            {lt("rev_link")}
          </a>
        </div>
        <div className="sf-pdp-reviews__grid">
          {reviews.map((r) => (
            <article key={r.name + r.meta} className="sf-review">
              <div className="sf-review__stars">★★★★★</div>
              <p className="sf-review__text">«{r.text}»</p>
              <div className="sf-review__meta">
                <strong>{r.name}</strong>
                <span>{r.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
