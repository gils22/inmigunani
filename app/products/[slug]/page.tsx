import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/storefront/json-ld";
import { ProductDetail } from "@/components/storefront/product-detail";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getCatalog } from "@/lib/catalog";
import { formatPrice, isSoldOut, type Product as CatalogProduct } from "@/lib/products";
import { absoluteUrl, pageMetadata, SITE_NAME } from "@/lib/site";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // Cache Components butuh minimal satu parameter, juga saat semua produk disembunyikan.
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getCatalog()).products.find((item) => item.slug === slug);
  if (!product) return {};
  const description = describe(product);
  return {
    ...pageMetadata(`/products/${slug}`, product.name.id, description),
    openGraph: { type: "website", siteName: SITE_NAME, locale: "id_ID", images: product.images.slice(0, 1).map((image) => image.src) },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      {/* params hanya dibaca di dalam Suspense, supaya header dan footer bisa di-prefetch. */}
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
      <SiteFooter />
    </main>
  );
}

async function Product({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = (await getCatalog()).products.find((item) => item.slug === slug);
  if (!product) notFound();

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name.id,
    description: describe(product),
    image: product.images.map((image) => absoluteUrl(image.src)),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${slug}`),
      price: product.price,
      priceCurrency: "IDR",
      availability: `https://schema.org/${isSoldOut(product) ? "OutOfStock" : "InStock"}`,
    },
  };

  return (
    <>
      <JsonLd data={data} />
      <ProductDetail key={product.slug} product={product} />
    </>
  );
}

function describe(product: CatalogProduct) {
  const facts = (product.facts ?? []).map((fact) => fact.id).join(", ");
  return `${product.name.id}, ${formatPrice(product.price)}.${facts ? ` ${facts}.` : ""} Merchandise in.migunani, Yogyakarta.`;
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
      <Skeleton className="h-6 w-64" />
      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,764px)_1fr] lg:gap-20">
        <Skeleton className="aspect-square rounded-[12px] sm:ml-24" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
