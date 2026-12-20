/** UI catalog config over Prisma Product rows (no schema change). */

export type CatalogFilter = "all" | "rodd" | "night" | "day" | "daily";

export type LineTone = "beige" | "night" | "day" | "daily" | "none";

export type CatalogLine = {
  id: string;
  filter: Exclude<CatalogFilter, "all">;
  /** When filter=all, show one card for the line pointing to primary slug */
  primarySlug: string;
  /** Slugs shown when this filter is active (size variants) */
  variantSlugs: string[];
  tone: LineTone;
  titleKey: string;
  chipKey: string;
  descKey: string;
};

export const KASPI_STORE_SEARCH =
  "https://kaspi.kz/shop/search/?text=CoCo%27s+%D0%BF%D1%80%D0%BE%D0%BA%D0%BB%D0%B0%D0%B4%D0%BA%D0%B8";

export const INSTAGRAM_URL = "https://www.instagram.com/cocos.kaz/";

/** Slugs marked unavailable in Figma (still linkable to Kaspi). */
export const OUT_OF_STOCK = new Set(["day-280"]);

export const CATALOG_LINES: CatalogLine[] = [
  {
    id: "rodd",
    filter: "rodd",
    primarySlug: "panties-postpartum",
    variantSlugs: ["panties-postpartum"],
    tone: "beige",
    titleKey: "card1_title",
    chipKey: "card1_chip",
    descKey: "card1_desc",
  },
  {
    id: "night",
    filter: "night",
    primarySlug: "night-420",
    variantSlugs: ["night-420", "night-340"],
    tone: "night",
    titleKey: "card2_title",
    chipKey: "card2_chip",
    descKey: "card2_desc",
  },
  {
    id: "day",
    filter: "day",
    primarySlug: "day-245",
    variantSlugs: ["day-245", "day-280"],
    tone: "day",
    titleKey: "card3_title",
    chipKey: "card3_chip",
    descKey: "card3_desc",
  },
  {
    id: "daily",
    filter: "daily",
    primarySlug: "daily-20",
    variantSlugs: ["daily-20"],
    tone: "daily",
    titleKey: "card4_title",
    chipKey: "card4_chip",
    descKey: "card4_desc",
  },
];


export const PRODUCT_LINES: Record<
  string,
  { line: string; sizeLabel: string; packLabel: string; hideLayers?: boolean }
> = {
  "panties-postpartum": {
    line: "rodd",
    sizeLabel: "XL",
    packLabel: "5 шт",
    hideLayers: true,
  },
  "night-420": { line: "night", sizeLabel: "420 мм", packLabel: "4 шт" },
  "night-340": { line: "night", sizeLabel: "340 мм", packLabel: "6 шт" },
  "day-245": { line: "day", sizeLabel: "245 мм", packLabel: "8 шт" },
  "day-280": { line: "day", sizeLabel: "280 мм", packLabel: "8 шт" },
  "daily-20": { line: "daily", sizeLabel: "155 мм", packLabel: "20 шт" },
};

export function siblingSlugs(slug: string): string[] {
  const meta = PRODUCT_LINES[slug];
  if (!meta) return [slug];
  const line = CATALOG_LINES.find((l) => l.id === meta.line);
  return line?.variantSlugs ?? [slug];
}

export type BundleDef = {
  id: string;
  flagship?: boolean;
  titleKey: string;
  subKey: string;
  badgeKey: string;
  itemsKeys: [string, string, string];
  oldPrice: number;
  newPrice: number;
  save: number;
  /** Primary Kaspi deep-link product slug or search */
  kaspiSlug?: string;
  kaspiSearch?: boolean;
};

export const BUNDLES: BundleDef[] = [
  {
    id: "maternity-bag",
    flagship: true,
    titleKey: "bun1_title",
    subKey: "bun1_sub",
    badgeKey: "bun1_badge",
    itemsKeys: ["bun1_li1", "bun1_li2", "bun1_li3"],
    oldPrice: 5940,
    newPrice: 5490,
    save: 450,
    kaspiSlug: "panties-postpartum",
  },
  {
    id: "calm-night",
    titleKey: "bun2_title",
    subKey: "bun2_sub",
    badgeKey: "bun2_badge",
    itemsKeys: ["bun2_li1", "bun2_li2", "bun2_li3"],
    oldPrice: 3040,
    newPrice: 2890,
    save: 150,
    kaspiSlug: "night-420",
  },
  {
    id: "full-cycle",
    titleKey: "bun3_title",
    subKey: "bun3_sub",
    badgeKey: "bun3_badge",
    itemsKeys: ["bun3_li1", "bun3_li2", "bun3_li3"],
    oldPrice: 3330,
    newPrice: 2990,
    save: 340,
    kaspiSlug: "day-245",
  },
  {
    id: "three-months",
    titleKey: "bun4_title",
    subKey: "bun4_sub",
    badgeKey: "bun4_badge",
    itemsKeys: ["bun4_li1", "bun4_li2", "bun4_li3"],
    oldPrice: 7800,
    newPrice: 6990,
    save: 810,
    kaspiSearch: true,
  },
];

export type ReviewDef = {
  name: string;
  text: string;
  meta: string;
  productSlug?: string;
};

export const HOME_REVIEWS: ReviewDef[] = [
  {
    name: "Галина",
    text: "Лучших прокладок я не видела. Мега тонкие, хорошо впитывают, кожа сухая, пользуюсь после родов, жаль что не нашла их раньше. Супер товар, рекомендую.",
    meta: "Ночные CoCo’s 340 мм · Kaspi",
    productSlug: "night-340",
  },
  {
    name: "Юлия",
    text: "Ночные прокладки. На обильные дни самое то. Длинные, зато нигде не протечёт и точно хватит на ночь. Невероятно тонкие и мягкие. Приятно носить.",
    meta: "Ночные макси CoCo’s 420 мм · Kaspi",
    productSlug: "night-420",
  },
  {
    name: "Бакткуль",
    text: "Прокладки супер! Не вызывают аллергии и раздражение. Мягкие, дышащие. Рекомендую.",
    meta: "Дневные CoCo’s 245 мм · Kaspi",
    productSlug: "day-245",
  },
  {
    name: "Юлия и Ксения",
    text: "Тонкие, хорошие ежедневки. Запах приятный, на ощупь очень нежные. Всё понравилось, уже беру не первый раз.",
    meta: "Ежедневные CoCo’s 20 шт · Kaspi",
    productSlug: "daily-20",
  },
  {
    name: "Ақмарал",
    text: "Очень хорошие прокладки, лёгкие воздушные, к тому же х/б. Берём не первый раз, очень довольны.",
    meta: "Ночные CoCo’s 340 мм · Kaspi",
    productSlug: "night-340",
  },
  {
    name: "Анжелика",
    text: "Всё понравилось, уже беру не первый раз. Спасибо! Отличный послеродовой набор в роддом.",
    meta: "Послеродовой набор CoCo’s · Kaspi",
    productSlug: "panties-postpartum",
  },
];

export const PRODUCT_REVIEWS: Record<string, ReviewDef[]> = {
  "night-420": HOME_REVIEWS.filter((r) => r.productSlug === "night-420" || r.productSlug === "night-340"),
  "night-340": HOME_REVIEWS.filter((r) => r.productSlug === "night-420" || r.productSlug === "night-340"),
  "day-245": HOME_REVIEWS.filter((r) => r.productSlug === "day-245"),
  "day-280": HOME_REVIEWS.filter((r) => r.productSlug === "day-245"),
  "daily-20": HOME_REVIEWS.filter((r) => r.productSlug === "daily-20"),
  "panties-postpartum": HOME_REVIEWS.filter((r) => r.productSlug === "panties-postpartum"),
};

export const CERTS = [
  {
    id: "sgr",
    src: "/landing/assets/certs/cert-sgr.jpg",
    title: "СГР ЕАЭС — Свидетельство о государственной регистрации",
    badge: "ЕАЭС · Бессрочное",
    name: "СГР ЕАЭС",
    body: "№ KG.11.01.09.012.E.002125.04.25 от 15.04.2025 г.",
  },
  {
    id: "fda",
    src: "/landing/assets/certs/cert-fda.jpg",
    title: "FDA Device Registration (США)",
    badge: "США · Medical Device",
    name: "FDA Registration",
    body: "Registration № 3016816262. Листинг D380480.",
  },
  {
    id: "sgs",
    src: "/landing/assets/certs/cert-sgs.jpg",
    title: "SGS Test Report (Швейцария)",
    badge: "Швейцария · + CE Европа",
    name: "SGS & CE Conformity",
    body: "Протокол № GZCPCH24008696-01_EN.",
  },
];
