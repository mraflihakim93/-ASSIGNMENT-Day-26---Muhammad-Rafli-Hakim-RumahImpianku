import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProductCard from "../components/products/ProductCard";
import ProductCardSkeleton from "../components/products/ProductCardSkeleton";
import { EmptyState, ErrorState, Pagination } from "../components/ui";
import { useApi, useDebouncedValue } from "../hooks";
import { productService } from "../services";
import { pageCount } from "../utils/format";

const PER_PAGE = 8;

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const pageParam = Number(params.get("page") ?? 1);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const category = params.get("category") ?? "";

  const [term, setTerm] = useState(params.get("q") ?? "");
  const query = useDebouncedValue(term, 450);

  const { data, loading, error, reload } = useApi(
    ({ signal }) =>
      productService.list({
        limit: PER_PAGE,
        skip: (page - 1) * PER_PAGE,
        category,
        q: query.trim(),
        signal,
      }),
    [page, category, query]
  );

  const categories = useApi(({ signal }) => productService.categories({ signal }), []);
  const totalPages = pageCount(data?.total ?? 0, PER_PAGE);

  const updateParams = (patch) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([key, value]) => {
        if (!value) next.delete(key);
        else next.set(key, String(value));
      });
      return next;
    });
  };

  useEffect(() => {
    updateParams({ page: page > 1 ? page : "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Katalog properti"
        title="Properti yang sedang dipasarkan"
        description="Harga ditampilkan dalam rupiah (estimasi kurs). Data diambil dari API, jadi stok dan rating selalu terbaru."
      />

      <div className="shell">
        <div className="mb-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl2 border border-line bg-white p-2">
            <div className="flex flex-1 items-center gap-2 rounded-xl bg-cloud px-3.5">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Cari properti, misal: sofa, laptop, karpet"
                aria-label="Cari produk"
                className="w-full border-0 bg-transparent py-2.5 text-[0.9rem] outline-none placeholder:text-ink-muted"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <CategoryChip
              active={!category}
              onClick={() => updateParams({ category: "", page: "" })}
              label="Semua"
            />
            {(categories.data ?? []).map((item) => (
              <CategoryChip
                key={item}
                active={category === item}
                onClick={() => updateParams({ category: item, page: "" })}
                label={item.replace(/-/g, " ")}
              />
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: PER_PAGE }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : (data?.products ?? []).length === 0 ? (
          <EmptyState
            title="Belum ada properti yang cocok"
            description="Coba kata kunci lain atau pilih kategori berbeda."
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(data?.products ?? []).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-9 flex flex-col items-center gap-3">
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(next) => updateParams({ page: next > 1 ? next : "" })}
              />
              <p className="text-[0.78rem] text-ink-muted">
                Halaman {page} dari {totalPages} · {data?.total ?? 0} properti
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CategoryChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[0.8rem] font-semibold capitalize transition ${
        active
          ? "border-brand-600 bg-brand-600 text-white shadow-glow"
          : "border-line bg-white text-ink-soft hover:border-brand-600 hover:text-brand-600"
      }`}
    >
      {label}
    </button>
  );
}
