import { Star, Package } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import AppLink from "../ui/AppLink";
import { formatRupiah } from "../../utils/format";

export default function ProductCard({ product }) {
  const lowStock = typeof product.stock === "number" && product.stock <= 10;

  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-cloud">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {lowStock && (
          <span className="absolute left-3 top-3 rounded-md bg-rose-600 px-2 py-0.5 text-[0.68rem] font-bold text-white">
            Stok {product.stock}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="brand">{product.category?.replace(/-/g, " ")}</Badge>
          <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-ink-soft">
            <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
            {Number(product.rating ?? 0).toFixed(1)}
          </span>
        </div>

        <h3 className="line-clamp-2 text-[0.9rem] font-bold leading-snug text-ink">
          {product.title}
        </h3>

        <p className="mt-auto font-display text-[1.05rem] font-extrabold tracking-tight text-brand-700">
          {formatRupiah(product.price)}
        </p>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="inline-flex items-center gap-1 text-[0.75rem] text-ink-muted">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            {product.stock ?? 0} unit
          </span>
          <AppLink
            to={`/products/${product.id}`}
            className="text-[0.8rem] font-semibold text-brand-600 hover:underline"
          >
            Detail
          </AppLink>
        </div>
      </div>
    </Card>
  );
}
