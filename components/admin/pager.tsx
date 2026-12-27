import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";

const link = "flex size-11 items-center justify-center rounded-full text-sm font-medium";

export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  // Paling banyak 5 nomor halaman di sekitar halaman aktif.
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => first + index);

  return (
    <Pagination className="mt-5">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <Link href={href(page - 1)} aria-label="Halaman sebelumnya" className={link}>
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          </PaginationItem>
        )}
        {numbers.map((number) => (
          <PaginationItem key={number}>
            <Link href={href(number)} aria-current={number === page ? "page" : undefined} className={`${link} ${number === page ? "bg-black text-white" : "hover:bg-white"}`}>
              {number}
            </Link>
          </PaginationItem>
        ))}
        {page < pages && (
          <PaginationItem>
            <Link href={href(page + 1)} aria-label="Halaman berikutnya" className={link}>
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}
