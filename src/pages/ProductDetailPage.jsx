import { useParams } from "react-router-dom";
import { Bath, BedDouble, Check, FileText, MapPin, Maximize2, Star } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { ErrorState, Spinner } from "../components/ui";
import AppLink from "../components/ui/AppLink";
import { useApi } from "../hooks";
import { productService } from "../services";
import { formatRupiah } from "../utils/format";

const specs = [
  { key: "bedrooms", label: "Kamar tidur", icon: BedDouble, suffix: "KT" },
  { key: "bathrooms", label: "Kamar mandi", icon: Bath, suffix: "KM" },
  { key: "area", label: "Luas bangunan", icon: Maximize2, suffix: "m²" },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, loading, error, reload } = useApi(
    ({ signal }) => productService.detail(id, { signal }),
    [id]
  );

  if (loading) return <Spinner label="Memuat detail produk…" />;

  if (error) {
    return (
      <div className="shell py-12">
        <ErrorState
          title="Produk tidak bisa dibuka"
          message={error.status === 404 ? "Produk ini tidak ditemukan." : error.message}
          onRetry={reload}
        />
      </div>
    );
  }

  return (
    <div className="pb-16">
      <PageHeader
        backTo="/products"
        backLabel="Semua listing"
        eyebrow={product.kind}
        title={product.title}
        description={product.description}
      />

      <div className="shell grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-4">
          <div className="grid place-items-center overflow-hidden rounded-xl3 border border-line bg-white p-6">
            <img
              src={product.image}
              alt={product.title}
              className="aspect-[4/3] w-full object-contain"
            />
          </div>
          <p className="rounded-xl border border-line bg-cloud px-4 py-3 text-[0.78rem] text-ink-soft">
            Properti ini terdaftar sebagai {product.kind.toLowerCase()} di{" "}
            {product.location}. Data kamar, luas, dan sertifikat mengikuti listing
            yang disimpan pada katalog marketplace.
          </p>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="brand">{product.kind}</Badge>
                <span className="inline-flex items-center gap-1 text-[0.8rem] font-semibold text-ink-soft">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
                  {Number(product.rating ?? 0).toFixed(1)} / 5
                  {product.reviews > 0 && (
                    <span className="text-ink-muted">({product.reviews} ulasan)</span>
                  )}
                </span>
              </div>

              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-ink-muted">
                  Harga
                </p>
                <p className="font-display text-[1.8rem] font-extrabold tracking-tight text-brand-700">
                  {formatRupiah(product.price, 1)}
                </p>
                <p className="text-[0.75rem] text-ink-muted">
                  Status: {product.listingType}
                </p>
              </div>

              <p className="flex items-center gap-2 text-[0.86rem] text-ink-soft">
                <MapPin className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                {product.location}
              </p>


              <ul className="grid grid-cols-3 gap-2 rounded-xl bg-cloud p-3">
                {specs.map(({ key, label, icon: Icon, suffix }) => (
                  <li key={key} className="flex flex-col items-center gap-1 text-center">
                    <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    <span className="text-[0.9rem] font-bold text-ink">
                      {product[key]} {suffix}
                    </span>
                    <span className="text-[0.7rem] text-ink-muted">{label}</span>
                  </li>
                ))}
              </ul>

              <p className="flex items-center gap-2 text-[0.86rem] text-ink-soft">
                <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Sertifikat {product.certificate}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <AppLink to="/products" className="btn-outline">
                  Kembali
                </AppLink>
                <AppLink to="/users" className="btn-dark">
                  Hubungi agen
                </AppLink>
                <AppLink to="/products/manage" className="btn-outline">
                  Kelola listing
                </AppLink>
              </div>
            </CardBody>
          </Card>

          {product.amenities?.length > 0 && (
            <Card>
              <CardBody className="grid gap-3">
                <h2 className="text-[0.95rem]">Fasilitas & keunggulan</h2>
                <ul className="grid grid-cols-2 gap-2">
                  {product.amenities.map((item) => (
                    <li key={item} className="flex items-center gap-1.5 text-[0.82rem] text-ink-soft">
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
