import { SearchX } from "lucide-react";

export default function EmptyState({ title = "Data tidak ditemukan", description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl2 border border-dashed border-line bg-cloud px-6 py-12 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink-muted">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="font-semibold text-ink">{title}</p>
      {description && <p className="max-w-[38ch] text-[0.86rem] text-ink-soft">{description}</p>}
      {action}
    </div>
  );
}
