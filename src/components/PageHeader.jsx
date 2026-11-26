import AppLink from "./ui/AppLink";

export default function PageHeader({ eyebrow, title, description, backTo, backLabel, meta }) {
  return (
    <div className="shell pb-8 pt-10 lg:pt-14">
      {backTo && (
        <AppLink
          to={backTo}
          className="mb-4 inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-ink-soft hover:text-ink"
        >
          ← {backLabel ?? "Kembali"}
        </AppLink>
      )}

      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1 className="mt-3 max-w-[22ch] text-[clamp(1.6rem,3.2vw,2.35rem)]">{title}</h1>
      {description && (
        <p className="mt-3 max-w-[58ch] text-[0.95rem] text-ink-soft">{description}</p>
      )}
      {meta}
    </div>
  );
}
