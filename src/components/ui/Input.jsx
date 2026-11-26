import { useId } from "react";
import { cn } from "../../lib/cn";

export default function Input({
  label,
  error,
  hint,
  icon: Icon,
  className = "",
  id,
  ...props
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[0.82rem] font-semibold text-ink">
          {label}
        </label>
      )}

      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border bg-white px-3.5 transition",
          "focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15",
          error ? "border-rose-400" : "border-line",
          className
        )}
      >
        {Icon && <Icon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="w-full border-0 bg-transparent py-2.5 text-[0.9rem] text-ink outline-none placeholder:text-ink-muted"
          {...props}
        />
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-[0.78rem] font-medium text-rose-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${inputId}-hint`} className="text-[0.78rem] text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
