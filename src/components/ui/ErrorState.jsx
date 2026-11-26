import { AlertTriangle } from "lucide-react";
import Button from "./Button";

export default function ErrorState({
  title = "Gagal memuat data",
  message = "Terjadi kesalahan saat menghubungi server.",
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl2 border border-rose-100 bg-rose-50/60 px-6 py-12 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-rose-600">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="font-semibold text-ink">{title}</p>
      <p className="max-w-[40ch] text-[0.86rem] text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
