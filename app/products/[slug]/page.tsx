import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/storefront/product-detail";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getCatalog } from "@/lib/catalog";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // Cache Components butuh minimal satu parameter, juga saat semua produk disembunyikan.
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getCatalog()).products.find((item) => item.slug === slug);
  return { title: product ? `${product.name.id} | in.migunani` : "in.migunani" };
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

  return <ProductDetail key={product.slug} product={product} />;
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
