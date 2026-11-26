import { useMemo } from "react";
import { cn } from "../../lib/cn";

const MAX_PAGES = 10;

function buildRange(current, total) {
  const pages = [];
  const start = Math.max(1, Math.min(current - 2, total - MAX_PAGES + 1));
  const end = Math.min(total, start + MAX_PAGES - 1);

  if (start > 1) pages.push(1);
  if (start > 2) pages.push("start-ellipsis");

  for (let page = start; page <= end; page += 1) pages.push(page);

  if (end < total - 1) pages.push("end-ellipsis");
  if (end < total) pages.push(total);

  return pages;
}

export default function Pagination({ page, totalPages, onChange, className = "" }) {
  const pages = useMemo(() => buildRange(page, Math.max(1, totalPages)), [page, totalPages]);
  if (totalPages <= 1) return null;

  const baseBtn =
    "h-9 min-w-9 rounded-lg border text-[0.82rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label="Navigasi halaman"
      className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
        className={cn(baseBtn, "border-line bg-white px-3 text-ink-soft hover:border-brand-600 hover:text-brand-600")}
      >
        ‹
      </button>

      {pages.map((item, index) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              baseBtn,
              item === page
                ? "border-brand-600 bg-brand-600 px-2 text-white shadow-glow"
                : "border-line bg-white px-2 text-ink-soft hover:border-brand-600 hover:text-brand-600"
            )}
          >
            {item}
          </button>
        ) : (
          <span key={`${item}-${index}`} className="px-1 text-ink-muted">
            …
          </span>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Halaman berikutnya"
        className={cn(baseBtn, "border-line bg-white px-3 text-ink-soft hover:border-brand-600 hover:text-brand-600")}
      >
        ›
      </button>
    </nav>
  );
}
