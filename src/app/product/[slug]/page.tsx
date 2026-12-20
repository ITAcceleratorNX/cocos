import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getPartnerSession } from "@/lib/auth";
import { TrackReferral } from "@/components/TrackReferral";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { StoreFooter } from "@/components/storefront/StoreFooter";
import { ProductDetails } from "@/components/storefront/ProductDetails";
import {
  OUT_OF_STOCK,
  PRODUCT_LINES,
  PRODUCT_REVIEWS,
  siblingSlugs,
} from "@/lib/catalog";
import "@/app/storefront.css";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;

  const [product, catalog, session] = await Promise.all([
    prisma.product.findUnique({ where: { slug } }),
    prisma.product.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    getPartnerSession().catch(() => null),
  ]);

  if (!product || !product.active) notFound();

  const kaspiHref = ref
    ? `/go/kaspi/${product.slug}?ref=${encodeURIComponent(ref)}`
    : `/go/kaspi/${product.slug}`;
  const refQuery = ref ? `?ref=${encodeURIComponent(ref)}` : "";

  const sibs = siblingSlugs(product.slug);
  const variants = sibs
    .map((s) => catalog.find((p) => p.slug === s))
    .filter(Boolean)
    .map((p) => ({
      slug: p!.slug,
      name: p!.name,
      sizeLabel: PRODUCT_LINES[p!.slug]?.sizeLabel || p!.name,
    }));

  const reviews = PRODUCT_REVIEWS[product.slug] || [];

  return (
    <div className="storefront">
      <TrackReferral refCode={ref} productSlug={product.slug} />
      <StoreHeader authed={Boolean(session)} />

      <main className="sf-container sf-pdp">
        <Link href="/#catalog" className="sf-pdp__back">
          ← Каталог
        </Link>

        <ProductDetails
          product={{
            slug: product.slug,
            name: product.name,
            description: product.description,
            priceKzt: product.priceKzt,
            imageUrl: product.imageUrl,
          }}
          variants={variants}
          reviews={reviews}
          kaspiHref={kaspiHref}
          refQuery={refQuery}
        />

        {OUT_OF_STOCK.has(product.slug) && (
          <p className="sf-note" style={{ marginTop: "1rem" }}>
            Товар отмечен как «Нет в наличии», переход на Kaspi сохранён при наличии ссылки.
          </p>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
