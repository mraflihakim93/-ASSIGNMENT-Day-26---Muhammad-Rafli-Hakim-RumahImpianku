import { cn } from "../../lib/cn";

const variants = {
  primary: "bg-brand-600 text-white shadow-glow hover:bg-brand-700",
  secondary: "border border-line bg-white text-ink hover:border-brand-600 hover:text-brand-600",
  ghost: "text-ink-soft hover:bg-cloud hover:text-ink",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

const sizes = {
  sm: "px-3.5 py-2 text-[0.82rem]",
  md: "px-5 py-2.5 text-[0.9rem]",
  lg: "px-6 py-3 text-[0.94rem]",
};

export default function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  ...props
}) {
  const isDisabled = loading || props.disabled;

  return (
    <Tag
      {...props}
      disabled={Tag === "button" ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </Tag>
  );
}
