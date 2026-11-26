import { Bath, BedDouble, Maximize2, Star } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import AppLink from "../ui/AppLink";
import { formatRupiah } from "../../utils/format";

export default function ProductCard({ product }) {
  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-white p-4">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-brand-600 px-2 py-0.5 text-[0.68rem] font-bold text-white shadow-sm">
          {product.kind}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 text-[0.68rem] font-bold text-ink-soft">
          <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
          {Number(product.rating ?? 0).toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 border-t border-line p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="brand">{product.kind}</Badge>
          <span className="text-[0.75rem] font-semibold text-ink-soft">{product.certificate}</span>
        </div>

        <h3 className="line-clamp-2 text-[0.9rem] font-bold leading-snug text-ink">
          {product.title}
        </h3>

        <p className="text-[0.76rem] text-ink-muted">
          Ditawarkan oleh agen wilayah {product.location}
        </p>

        <p className="mt-auto font-display text-[1.05rem] font-extrabold tracking-tight text-brand-700">
          {formatRupiah(product.price, 1)}
        </p>

        <ul className="flex gap-3 border-t border-line pt-3 text-[0.75rem] text-ink-soft">
          <li className="flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            {product.bedrooms} KT
          </li>
          <li className="flex items-center gap-1">
            <Bath className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            {product.bathrooms} KM
          </li>
          <li className="flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            {product.area} m²
          </li>
        </ul>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-[0.75rem] text-ink-muted">
            {product.reviews > 0 ? `${product.reviews} ulasan` : "Belum ada ulasan"}
          </span>
          <AppLink
            to={`/products/${product.listingId}`}
            className="text-[0.8rem] font-semibold text-brand-600 hover:underline"
          >
            Detail
          </AppLink>
        </div>
      </div>
    </Card>
  );
}
