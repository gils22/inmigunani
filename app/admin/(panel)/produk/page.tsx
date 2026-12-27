import { Loading } from "@/components/admin/loading";
import { asc, inArray, sql } from "drizzle-orm";
import { Eye, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Pager } from "@/components/admin/pager";
import { ProductFilter } from "@/components/admin/product-filter";
import { productsHref } from "@/components/admin/product-href";
import { button, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { categories, productImages, products, variants } from "@/lib/db/schema";
import { formatPrice } from "@/lib/products";

const PER_PAGE = 10;

export default function ProductsPage({ searchParams }: PageProps<"/admin/produk">) {
  return (
    <Suspense fallback={<Loading />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: Pick<PageProps<"/admin/produk">, "searchParams">) {
  await requireAdmin();
  const query = await searchParams;
  const [all, groups] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.nameId,
        price: products.price,
        categoryId: products.categoryId,
        isVisible: products.isVisible,
        stock: sql<number>`coalesce(sum(${variants.stock}), 0)::int`,
      })
      .from(products)
      .leftJoin(variants, sql`${variants.productId} = ${products.id}`)
      .groupBy(products.id)
      .orderBy(asc(products.createdAt), asc(products.slug)),
    db.select().from(categories).orderBy(asc(categories.nameId)),
  ]);

  const status = query.stok === "ready" || query.stok === "habis" ? query.stok : "";
  const category = groups.find((group) => group.id === query.kategori)?.id ?? "";
  const found = all
    .filter((product) => (!category || product.categoryId === category) && (!status || (status === "habis") === (product.stock === 0)))
    // Stok habis selalu di bawah; urutan lainnya tetap.
    .sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.hal)) || 1));
  const list = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const photos = list.length
    ? await db.select().from(productImages).where(inArray(productImages.productId, list.map((product) => product.id))).orderBy(asc(productImages.position))
    : [];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Produk</h1>
        <Link href="/admin/produk/baru" aria-label="Tambah produk" className={`${button} gap-1.5`}>
          <Plus className="size-4" aria-hidden /> Produk
        </Link>
      </div>
      <div className="mt-4">
        <ProductFilter status={status} category={category} categories={groups.map((group) => ({ value: group.id, label: group.nameId }))} />
      </div>
      <p className="mt-3 text-sm text-neutral-500">{found.length} produk</p>
      {found.length === 0 && <p className={`${card} mt-3 text-sm text-neutral-500`}>{all.length ? "Tidak ada produk dengan filter ini." : "Belum ada produk."}</p>}
      <ul className="mt-3 space-y-3">
        {list.map((product) => {
          const cover = photos.find((photo) => photo.productId === product.id);
          return (
            <li key={product.id} className={`${card} flex items-center gap-3`}>
              <div className="relative size-20 shrink-0 overflow-hidden rounded-[12px] bg-[#f4f4f4]">
                {cover && <Image src={cover.url} alt="" fill sizes="80px" className={`object-contain p-1.5 ${product.stock === 0 ? "opacity-40" : ""}`} />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{product.name}</h2>
                <p className="text-sm text-neutral-600">{formatPrice(product.price)}</p>
                <p className="mt-1 text-sm">
                  {product.stock === 0 ? (
                    <span className="inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">Stok habis</span>
                  ) : (
                    <span className="text-neutral-600">Total stok: {product.stock}</span>
                  )}
                </p>
                {!product.isVisible && <p className="text-xs text-neutral-500">Disembunyikan dari toko</p>}
              </div>
              <Link href={`/admin/produk/${product.id}`} aria-label={`Detail ${product.name}`} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 hover:bg-neutral-100">
                <Eye className="size-5" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
      <Pager page={page} pages={pages} href={(next) => productsHref(status, category, next)} />
    </>
  );
}
