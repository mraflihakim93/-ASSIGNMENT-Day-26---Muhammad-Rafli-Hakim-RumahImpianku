import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProductCard from "../components/products/ProductCard";
import ProductCardSkeleton from "../components/products/ProductCardSkeleton";
import { EmptyState, ErrorState, Pagination } from "../components/ui";
import AppLink from "../components/ui/AppLink";
import { useApi, useDebouncedValue } from "../hooks";
import { propertyCategories, productService } from "../services";
import { formatRupiah, pageCount } from "../utils/format";

const ALLOWED = propertyCategories;

const PER_PAGE = 8;

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const pageParam = Number(params.get("page") ?? 1);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const categoryParam = params.get("category") ?? "";
  const category = ALLOWED.includes(categoryParam) ? categoryParam : "";

  const [term, setTerm] = useState(params.get("q") ?? "");
  const query = useDebouncedValue(term, 450);

  const { data, loading, error, reload } = useApi(
    ({ signal }) =>
      productService.list({
        limit: PER_PAGE,
        skip: (page - 1) * PER_PAGE,
        category,
        q: query,
        signal,
      }),
    [page, category, query]
  );

  const categories = useApi(({ signal }) => productService.categories({ signal }), []);
  const totalPages = pageCount(data?.total ?? 0, PER_PAGE);
  const categoryList = categories.data ?? [];
  const totalAll = categoryList.reduce((sum, item) => sum + item.count, 0);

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

  if (category) {
    const active = categoryList.find((item) => item.slug === category);
    return (
      <div className="pb-16">
        <PageHeader
          backTo="/products"
          backLabel="Semua kategori"
          eyebrow="Kategori properti"
          title={active?.label ?? category}
          description={active?.description ?? "Daftar unit pada kategori ini."}
          meta={
            active && (
              <div className="mt-5 flex flex-wrap gap-2 text-[0.8rem] text-ink-soft">
                <Stat label="Unit tersedia" value={`${active.count} unit`} />
                <Stat label="Dijual" value={`${active.forSale} unit`} />
                <Stat label="Disewa" value={`${active.forRent} unit`} />
                {active.minPrice > 0 && (
                  <Stat label="Harga mulai" value={formatRupiah(active.minPrice, 1)} />
                )}
              </div>
            )
          }
        />

        <div className="shell">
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
              title="Belum ada unit pada kategori ini"
              description="Silakan kembali ke katalog atau pilih kategori lain."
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
                  Halaman {page} dari {totalPages} · {data?.total ?? 0} unit {active?.label?.toLowerCase() ?? ""}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Katalog properti"
        title="Properti yang sedang dipasarkan"
        description="Telusuri rumah, apartemen, villa, dan ruko yang sedang dipasarkan. Harga dalam rupiah, lengkap dengan kamar, luas bangunan, dan status sertifikat."
      />

      <div className="shell">
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[1rem]">Kategori properti</h2>
            <span className="text-[0.8rem] text-ink-muted">{totalAll} unit di katalog</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.loading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    aria-hidden="true"
                    className="h-44 animate-pulse rounded-xl2 border border-line bg-cloud"
                  />
                ))
              : categoryList.map((item) => (
                  <CategoryCard key={item.slug} item={item} />
                ))}
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl2 border border-line bg-white p-2">
            <div className="flex flex-1 items-center gap-2 rounded-xl bg-cloud px-3.5">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Cari properti, misal: rumah, villa, Bandung"
                aria-label="Cari properti"
                className="w-full border-0 bg-transparent py-2.5 text-[0.9rem] outline-none placeholder:text-ink-muted"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <CategoryChip
              active={!category}
              onClick={() => updateParams({ category: "", page: "" })}
              label={`Semua (${totalAll})`}
            />
            {categoryList.map((item) => (
              <CategoryChip
                key={item.slug}
                active={category === item.slug}
                onClick={() => updateParams({ category: item.slug, page: "" })}
                label={`${item.label} (${item.count})`}
              />
            ))}
          </div>
        </div>

        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-[1rem]">
            {query ? `Hasil pencarian "${query}"` : "Listing terbaru"}
          </h2>
          {!loading && !error && (
            <span className="text-[0.8rem] text-ink-muted">
              {data?.total ?? 0} unit ditemukan
            </span>
          )}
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

function Stat({ label, value }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1">
      <span className="text-ink-muted">{label}:</span>
      <span className="font-semibold text-ink">{value}</span>
    </span>
  );
}

function CategoryCard({ item }) {
  return (
    <AppLink
      to={`/products?category=${item.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl2 border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lift"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-cloud">
        <img
          src={item.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[0.68rem] font-bold text-ink">
          {item.count} unit
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[0.95rem] font-bold text-ink">{item.label}</h3>
          <ArrowRight
            className="h-4 w-4 text-brand-600 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
        <p className="text-[0.78rem] text-ink-soft">{item.description}</p>
        <p className="mt-auto pt-2 text-[0.75rem] text-ink-muted">
          {item.forSale} dijual · {item.forRent} disewa
          {item.minPrice > 0 && ` · mulai ${formatRupiah(item.minPrice, 1)}`}
        </p>
      </div>
    </AppLink>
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
