import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import PageHeader from "../components/PageHeader";
import UserCard from "../components/users/UserCard";
import UserCardSkeleton from "../components/users/UserCardSkeleton";
import { EmptyState, ErrorState, Pagination } from "../components/ui";
import { useApi, useDebouncedValue } from "../hooks";
import { userService } from "../services";
import { pageCount } from "../utils/format";

const PER_PAGE = 8;

export default function UsersPage() {
  const [params, setParams] = useSearchParams();
  const pageParam = Number(params.get("page") ?? 1);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const [term, setTerm] = useState(params.get("q") ?? "");
  const query = useDebouncedValue(term, 450);

  const { data, loading, error, reload } = useApi(
    ({ signal }) => userService.list({ limit: PER_PAGE, skip: (page - 1) * PER_PAGE, signal }),
    [page]
  );

  const search = useApi(
    ({ signal }) => userService.list({ limit: 100, skip: 0, q: query, signal }),
    [query]
  );

  const isSearching = query.trim().length > 0;
  const active = isSearching ? search : { data, loading, error, reload };

  const total = active.data?.total ?? 0;
  const totalPages = pageCount(total, isSearching ? 100 : PER_PAGE);

  const results = useMemo(() => {
    const list = active.data?.users ?? [];
    if (!isSearching) return list;
    const needle = query.trim().toLowerCase();
    return list.filter((user) =>
      [user.name, user.firstName, user.lastName, user.email, user.username, user.city, user.title]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [active.data, isSearching, query]);

  useEffect(() => {
    if (isSearching) return;
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (page === 1) next.delete("page");
      else next.set("page", String(page));
      return next;
    });
  }, [page, isSearching, setParams]);

  const goToPage = (nextPage) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) next.delete("page");
      else next.set("page", String(nextPage));
      return next;
    });
  };

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Data penjual"
        title="Daftar penjual di RumahImpian"
        description="Tekan detail untuk melihat profil agen, wilayah layanan, dan properti yang ditangani."
      />

      <div className="shell">
        <div className="mb-6 flex flex-col gap-3 rounded-xl2 border border-line bg-white p-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-cloud px-3.5">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Cari nama, email, atau wilayah"
              aria-label="Cari penjual"
              className="w-full border-0 bg-transparent py-2.5 text-[0.9rem] outline-none placeholder:text-ink-muted"
            />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-[0.78rem] font-semibold text-brand-700">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {isSearching ? `${results.length} hasil untuk “${query}”` : `${total} penjual`}
          </span>
        </div>

        {active.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: isSearching ? 4 : PER_PAGE }).map((_, index) => (
              <UserCardSkeleton key={index} />
            ))}
          </div>
        ) : active.error ? (
          <ErrorState
            message="Daftar penjual gagal dimuat. Server mungkin sedang lambat, coba lagi sebentar."
            onRetry={active.reload}
          />
        ) : results.length === 0 ? (
          <EmptyState
            title="Tidak ada penjual yang cocok"
            description="Coba kata kunci lain, atau hapus pencarian untuk melihat semua data."
            action={
              <button
                type="button"
                onClick={() => setTerm("")}
                className="text-[0.82rem] font-semibold text-brand-600 hover:underline"
              >
                Hapus pencarian
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {results.map((user, index) => (
                <UserCard key={user.id} user={user} index={index} />
              ))}
            </div>

            <div className="mt-9 flex flex-col items-center gap-3">
              {!isSearching && (
                <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
              )}
              <p className="text-[0.78rem] text-ink-muted">
                {isSearching
                  ? "Pencarian menampilkan maksimal 100 hasil"
                  : `Halaman ${page} dari ${totalPages} · ${total} penjual`}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
