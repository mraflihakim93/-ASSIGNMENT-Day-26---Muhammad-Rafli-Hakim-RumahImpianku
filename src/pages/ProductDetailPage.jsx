import { useParams } from "react-router-dom";
import { Package, Star, Truck, ShieldCheck } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { ErrorState, Spinner } from "../components/ui";
import AppLink from "../components/ui/AppLink";
import { useApi } from "../hooks";
import { productService } from "../services";
import { formatRupiah } from "../utils/format";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, loading, error, reload } = useApi(
    ({ signal }) => productService.detail(id, { signal }),
    [id]
  );

  if (loading) return <Spinner label="Memuat detail properti…" />;

  if (error) {
    return (
      <div className="shell py-12">
        <ErrorState
          title="Properti tidak bisa dibuka"
          message={error.status === 404 ? "Properti ini tidak ditemukan." : error.message}
          onRetry={reload}
        />
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];

  return (
    <div className="pb-16">
      <PageHeader
        backTo="/products"
        backLabel="Semua properti"
        eyebrow={product.category?.replace(/-/g, " ")}
        title={product.title}
        description={product.description}
      />

      <div className="shell grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-3">
          <div className="overflow-hidden rounded-xl3 border border-line bg-cloud">
            <img
              src={images[0]}
              alt={product.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.slice(1, 5).map((src) => (
                <div key={src} className="overflow-hidden rounded-xl border border-line bg-cloud">
                  <img src={src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <Card>
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="brand">{product.category?.replace(/-/g, " ")}</Badge>
                <span className="inline-flex items-center gap-1 text-[0.8rem] font-semibold text-ink-soft">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
                  {Number(product.rating ?? 0).toFixed(1)} / 5
                </span>
              </div>

              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-ink-muted">
                  Harga
                </p>
                <p className="font-display text-[1.8rem] font-extrabold tracking-tight text-brand-700">
                  {formatRupiah(product.price)}
                </p>
              </div>

              <ul className="grid gap-2.5 text-[0.86rem] text-ink-soft">
                <li className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Stok tersedia: {product.stock ?? 0} unit
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {product.shippingInformation ?? "Pengiriman menyesuaikan lokasi"}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  {product.warrantyInformation ?? "Garansi mengikuti penjual"}
                </li>
              </ul>

              <div className="flex flex-wrap gap-2 pt-1">
                <AppLink to="/products" className="btn-outline">
                  Kembali
                </AppLink>
                <AppLink to="/users" className="btn-dark">
                  Hubungi penjual
                </AppLink>
              </div>
            </CardBody>
          </Card>

          {product.reviews?.length > 0 && (
            <Card>
              <CardBody className="grid gap-3">
                <h2 className="text-[0.95rem]">Ulasan pembeli</h2>
                {product.reviews.slice(0, 3).map((review, index) => (
                  <div key={`${review.reviewerName}-${index}`} className="rounded-xl border border-line p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[0.84rem] font-bold">{review.reviewerName}</p>
                      <span className="inline-flex items-center gap-1 text-[0.76rem] text-ink-soft">
                        <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.82rem] text-ink-soft">{review.comment}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
