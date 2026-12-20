"use client";

import { useState } from "react";
import { useStoreT } from "@/components/storefront/useStoreT";
import {
  LAYERS,
  LAYER_LIST_LABELS_KK,
  LAYER_LIST_LABELS_RU,
  LAYER_MARKER_X,
} from "@/lib/layers";

export function LayersSection() {
  const { locale, lt } = useStoreT();
  const [active, setActive] = useState(1);
  const layer = LAYERS[active - 1];
  const labels = locale === "kk" ? LAYER_LIST_LABELS_KK : LAYER_LIST_LABELS_RU;

  const title = locale === "kk" ? layer.titleKk : layer.titleRu;
  const text = locale === "kk" ? layer.textKk : layer.textRu;
  const tags = locale === "kk" ? layer.tagsKk : layer.tagsRu;

  return (
    <section className="sf-section" id="layers" aria-labelledby="layers-heading">
      <div className="sf-container">
        <div className="sf-layers-wrap">
          <p className="sf-kicker">{lt("com_kicker")}</p>
          <h2 className="sf-title" id="layers-heading">
            {lt("layers_title")}
          </h2>
          <p className="sf-note">{lt("layers_hint")}</p>

          <div className="sf-layers">
            <div className="sf-layers__photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/storefront/layers-diagram.png" alt="" />
              {LAYERS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`sf-layer-marker ${active === l.id ? "is-active" : ""}`}
                  style={{ top: `${l.y}%`, left: `${LAYER_MARKER_X}%` }}
                  aria-label={`${l.id}`}
                  aria-pressed={active === l.id}
                  onClick={() => setActive(l.id)}
                >
                  {active === l.id ? l.id : ""}
                </button>
              ))}
            </div>

            <div className="sf-layers__aside">
              <div className="sf-layers__chips" role="tablist" aria-label={lt("layers_title")}>
                {LAYERS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    role="tab"
                    aria-selected={active === l.id}
                    className={active === l.id ? "is-active" : ""}
                    onClick={() => setActive(l.id)}
                  >
                    {l.id}
                  </button>
                ))}
              </div>
              <ul className="sf-layers__list">
                {LAYERS.map((l, i) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      className={`sf-layer-row ${active === l.id ? "is-active" : ""}`}
                      onClick={() => setActive(l.id)}
                    >
                      <span>{l.id}</span>
                      {labels[i]}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="sf-layers__detail" aria-live="polite">
                <h4>{title}</h4>
                <p>{text}</p>
                <div className="sf-layer-tags">
                  {tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
