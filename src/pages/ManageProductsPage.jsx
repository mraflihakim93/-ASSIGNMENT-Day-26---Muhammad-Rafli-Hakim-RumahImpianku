import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import PropertyForm from "../components/products/PropertyForm";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { Button, EmptyState, ErrorState, Spinner } from "../components/ui";
import { useApi } from "../hooks";
import { useAuth } from "../context/AuthContext.jsx";
import { productService, propertyLabel } from "../services";
import { formatRupiah } from "../utils/format";

export default function ManageProductsPage() {
  const { token } = useAuth();
  const list = useApi(({ signal }) => productService.list({ limit: 0, signal }), []);
  const [mode, setMode] = useState({ type: "create" });
  const [notice, setNotice] = useState(null);

  const properties = list.data?.products ?? [];
  const editing = mode.type === "edit" ? properties.find((item) => item.id === mode.id) : null;

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleCreate = async (payload) => {
    try {
      const record = await productService.create(payload, { token });
      setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${record.title}" ditambahkan.` });
      list.reload();
    } catch (error) {
      setNotice({ type: "error", message: error.message ?? "Gagal menambah produk." });
      throw error;
    }
  };

  const handleUpdate = async (payload) => {
    try {
      await productService.update(editing.id, payload, { token });
      setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${payload.title}" diperbarui.` });
      list.reload();
    } catch (error) {
      setNotice({ type: "error", message: error.message ?? "Gagal memperbarui produk." });
      throw error;
    }
  };

  const handleDelete = async (property) => {
    const yakin = window.confirm(`Hapus "${property.title}" dari database?`);
    if (!yakin) return;
    try {
      await productService.remove(property.id, { token });
      if (editing?.id === property.id) setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${property.title}" dihapus.` });
      list.reload();
    } catch (error) {
      setNotice({
        type: "error",
        message: error.message ?? "Gagal menghapus produk. Data tidak diubah.",
      });
    }
  };

  const stats = [
    { label: "Total listing", value: properties.length },
    {
      label: "Kategori",
      value: new Set(properties.map((item) => item.category)).size,
    },
  ];

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="CRUD produk"
        title="List Product"
        description="Tambah, ubah, dan hapus properti."
      />

      <div className="shell grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            {stats.map((item) => (
              <div key={item.label} className="rounded-xl2 border border-line bg-white p-3">
                <p className="font-display text-[1.3rem] font-extrabold text-ink">{item.value}</p>
                <p className="text-[0.74rem] text-ink-muted">{item.label}</p>
              </div>
            ))}
          </div>

          {notice && (
            <p
              role={notice.type === "error" ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-[0.85rem] font-medium ${
                notice.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {notice.message}
            </p>
          )}

          <Card className="overflow-hidden">
            <CardHeader
              title="Daftar listing"
              subtitle={
                list.loading
                  ? "Memuat dari API…"
                  : `${properties.length} properti di database`
              }
            />

            <CardBody className="p-0">
              {list.loading ? (
                <Spinner label="Memuat produk…" />
              ) : list.error ? (
                <div className="p-5">
                  <ErrorState message={list.error.message} onRetry={list.reload} />
                </div>
              ) : properties.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    title="Belum ada listing"
                    description="Tambahkan produk pertama lewat form di samping."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {properties.map((property) => (
                    <li
                      key={property.id}
                      className={`flex flex-wrap items-center gap-3 p-3.5 ${
                        editing?.id === property.id ? "bg-brand-50/50" : ""
                      }`}
                    >
                      <img
                        src={property.image}
                        alt=""
                        loading="lazy"
                        className="h-14 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.88rem] font-bold text-ink">
                          {property.title}
                        </p>
                        <p className="truncate text-[0.76rem] text-ink-muted">
                          {property.kind ?? propertyLabel?.(property.category)} · {property.listingType} · {property.location}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone="brand">
                            {property.kind ?? propertyLabel?.(property.category) ?? property.category}
                          </Badge>
                          <span className="text-[0.75rem] font-semibold text-brand-700">
                            {formatRupiah(property.price, 1)}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setMode({ type: "edit", id: property.id })}
                          aria-label={`Edit ${property.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(property)}
                          aria-label={`Hapus ${property.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Hapus
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <Card className="h-max">
          <CardHeader
            title={editing ? "Ubah listing" : "Tambah listing"}
            subtitle={
              editing
                ? `PUT /api/products/${editing.id}`
                : "POST /api/products — kirim sebagai seller"
            }
            action={
              editing && (
                <button
                  type="button"
                  onClick={() => setMode({ type: "create" })}
                  aria-label="Tutup form edit"
                  className="grid h-8 w-8 place-items-center rounded-full text-ink-muted hover:bg-cloud hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            }
          />
          <CardBody>
            <PropertyForm
              key={editing ? `edit-${editing.id}` : "create"}
              initial={editing}
              onSubmit={editing ? handleUpdate : handleCreate}
              onCancel={editing ? () => setMode({ type: "create" }) : undefined}
              submitLabel={editing ? "Simpan perubahan" : "Tambah listing"}
            />
            {!editing && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-cloud p-3 text-[0.76rem] text-ink-soft">
                <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                Listing baru langsung tersimpan di database dan muncul di katalog.
              </p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
