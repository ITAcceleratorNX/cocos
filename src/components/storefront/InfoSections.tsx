"use client";

import { useEffect, useRef, useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import { CERTS, HOME_REVIEWS, KASPI_STORE_SEARCH } from "@/lib/catalog";

export function ComfortSection() {
  const { lt } = useStoreT();
  return (
    <section className="sf-section" id="comfort">
      <div className="sf-container">
        <div className="sf-comfort-head">
          <h2 className="sf-title sf-comfort-head__title">{lt("com_title")}</h2>
          <p className="sf-comfort-head__note">{lt("com_note")}</p>
        </div>

        <div className="sf-comfort-grid">
          <article className="sf-comfort-main">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/storefront/comfort-cotton.jpg"
              alt=""
              className="sf-comfort-main__img"
            />
            <div className="sf-comfort-main__copy">
              <h3>{lt("com_p1_t")}</h3>
              <p>{lt("com_p1_d")}</p>
            </div>
          </article>

          <div className="sf-comfort-side">
            <article className="sf-comfort-card sf-comfort-card--sap">
              <h3>{lt("com_p2_t")}</h3>
              <p>{lt("com_p2_d")}</p>
            </article>

            <article className="sf-comfort-card sf-comfort-card--split">
              <div className="sf-comfort-card__copy">
                <h3>{lt("com_p3_t")}</h3>
                <p>{lt("com_p3_d")}</p>
              </div>
              <div className="sf-comfort-card__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/storefront/comfort-ultrathin.png" alt="" />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CertificatesSection() {
  const { lt } = useStoreT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<(typeof CERTS)[number] | null>(null);

  useEffect(() => {
    if (active) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [active]);

  return (
    <section className="sf-section" id="certificates">
      <div className="sf-container">
        <p className="sf-kicker">{lt("cert_kicker")}</p>
        <h2 className="sf-title">{lt("cert_title")}</h2>
        <p className="sf-note">{lt("cert_note")}</p>
        <div className="sf-certs">
          {CERTS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="sf-cert"
              onClick={() => setActive(c)}
              aria-label={`${lt("cert_zoom")}: ${c.name}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.src} alt={c.title} loading="lazy" />
              <div className="sf-cert__body">
                <span className="sf-kicker">{c.badge}</span>
                <h3>{c.name}</h3>
                <p className="sf-cert__text">{c.body}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="sf-lightbox"
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setActive(null);
        }}
      >
        <div className="sf-lightbox__box">
          <div className="sf-lightbox__head">
            <strong>{active?.title || lt("cert_dialog")}</strong>
            <button type="button" className="sf-btn sf-btn--ghost" onClick={() => setActive(null)}>
              ✕
            </button>
          </div>
          {active && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={active.src} alt={active.title} />
          )}
        </div>
      </dialog>
    </section>
  );
}

export function ReviewsSection() {
  const { lt } = useStoreT();
  return (
    <section className="sf-section" id="reviews">
      <div className="sf-container">
        <div className="sf-reviews-head">
          <div>
            <p className="sf-kicker">{lt("rev_kicker")}</p>
            <h2 className="sf-title">{lt("rev_title")}</h2>
          </div>
          <a
            href={KASPI_STORE_SEARCH}
            target="_blank"
            rel="noopener noreferrer"
            className="sf-btn sf-btn--secondary"
          >
            {lt("rev_link")}
          </a>
        </div>
        <div className="sf-reviews">
          {HOME_REVIEWS.map((r) => (
            <article key={r.name + r.meta} className="sf-review">
              <div className="sf-review__stars" aria-label="5/5">
                ★★★★★
              </div>
              <p className="sf-review__text">«{r.text}»</p>
              <div className="sf-review__meta">
                <strong>{r.name}</strong>
                <span>{r.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { lt } = useStoreT();
  const [open, setOpen] = useState(1);
  const items = [1, 2, 3, 4, 5, 6] as const;

  return (
    <section className="sf-section" id="faq">
      <div className="sf-container sf-faq-head">
        <p className="sf-kicker">{lt("faq_kicker")}</p>
        <h2 className="sf-title">{lt("faq_title")}</h2>
      </div>
      <div className="sf-faq" role="list">
        {items.map((n) => {
          const isOpen = open === n;
          return (
            <div
              key={n}
              role="listitem"
              className={`sf-faq-item ${isOpen ? "is-open" : ""}`}
            >
              <button
                type="button"
                className="sf-acc"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? 0 : n)}
              >
                <span>{lt(`faq_q${n}` as "faq_q1")}</span>
                <span className="sf-faq__icon" aria-hidden>
                  {isOpen ? "×" : "+"}
                </span>
              </button>
              {isOpen && <div className="sf-faq__answer">{lt(`faq_a${n}` as "faq_a1")}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
