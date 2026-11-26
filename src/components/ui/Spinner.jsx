export default function Spinner({ label = "Memuat data…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-ink-muted">
      <span
        className="h-7 w-7 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600"
        aria-hidden="true"
      />
      <span className="text-[0.86rem]">{label}</span>
    </div>
  );
}
