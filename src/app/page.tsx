import { prisma } from "@/lib/prisma";
import { getPartnerSession } from "@/lib/auth";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { HeroSection } from "@/components/storefront/HeroSection";
import { CatalogSection } from "@/components/storefront/CatalogSection";
import { BundlesSection } from "@/components/storefront/BundlesSection";
import { LayersSection } from "@/components/storefront/LayersSection";
import {
  CertificatesSection,
  ComfortSection,
  FaqSection,
  ReviewsSection,
} from "@/components/storefront/InfoSections";
import "@/app/storefront.css";

/** Fallback when DB is unreachable — mirrors seed SKUs for local UI. */
const FALLBACK_PRODUCTS = [
  {
    id: "fb-1",
    slug: "panties-postpartum",
    name: "Послеродовые трусики Premium, 5 шт",
    priceKzt: 3500,
    imageUrl: "/landing/assets/products/panties-postpartum.jpg",
  },
  {
    id: "fb-2",
    slug: "night-420",
    name: "Ночные прокладки Premium 420 мм, 4 шт",
    priceKzt: 950,
    imageUrl: "/landing/assets/products/night-420.jpg",
  },
  {
    id: "fb-3",
    slug: "night-340",
    name: "Ночные прокладки Premium 340 мм, 6 шт",
    priceKzt: 1480,
    imageUrl: "/landing/assets/products/night-340.jpg",
  },
  {
    id: "fb-4",
    slug: "day-245",
    name: "Дневные прокладки Premium 245 мм, 8 шт",
    priceKzt: 1480,
    imageUrl: "/landing/assets/products/day-245.jpg",
  },
  {
    id: "fb-5",
    slug: "day-280",
    name: "Дневные прокладки Premium 280 мм, 8 шт",
    priceKzt: 1480,
    imageUrl: "/landing/assets/products/day-280.jpg",
  },
  {
    id: "fb-6",
    slug: "daily-20",
    name: "Ежедневные прокладки Premium, 20 шт",
    priceKzt: 1430,
    imageUrl: "/landing/assets/products/daily-20.jpg",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const [dbProducts, session] = await Promise.all([
    prisma.product
      .findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          slug: true,
          name: true,
          priceKzt: true,
          imageUrl: true,
        },
      })
      .catch(() => []),
    getPartnerSession().catch(() => null),
  ]);
  const products = dbProducts.length ? dbProducts : FALLBACK_PRODUCTS;

  return (
    <div className="storefront">
      <StoreHeader authed={Boolean(session)} />
      <main>
        <HeroSection refCode={ref} />
        <CatalogSection products={products} refCode={ref} />
        <BundlesSection refCode={ref} />
        <ComfortSection />
        <LayersSection />
        <CertificatesSection />
        <ReviewsSection />
        <FaqSection />
      </main>
      <StoreFooter />
    </div>
  );
}
