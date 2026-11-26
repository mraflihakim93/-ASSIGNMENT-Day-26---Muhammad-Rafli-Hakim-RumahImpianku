import { cn } from "../../lib/cn";

const tones = {
  neutral: "bg-cloud text-ink-soft",
  brand: "bg-brand-50 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
};

export default function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[0.72rem] font-bold capitalize",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
