import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import PropertyForm from "../components/products/PropertyForm";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { Button, EmptyState, ErrorState, Spinner } from "../components/ui";
import { useApi, usePropertyStore } from "../hooks";
import { productService, propertyLabel } from "../services";
import { formatRupiah } from "../utils/format";

export default function ManageProductsPage() {
  const list = useApi(({ signal }) => productService.list({ limit: 0, signal }), []);
  const store = usePropertyStore();
  const [mode, setMode] = useState({ type: "create" });
  const [notice, setNotice] = useState(null);

  const properties = useMemo(
    () => store.apply(list.data?.products ?? []),
    [store, list.data]
  );

  const editing = mode.type === "edit" ? properties.find((item) => item.id === mode.id) : null;

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleCreate = async (payload) => {
    try {
      const record = await store.create(payload);
      setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${record.title}" ditambahkan.` });
    } catch (error) {
      setNotice({ type: "error", message: error.message ?? "Gagal menambah produk." });
      throw error;
    }
  };

  const handleUpdate = async (payload) => {
    try {
      await store.update(editing.id, payload);
      setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${payload.title}" diperbarui.` });
    } catch (error) {
      setNotice({ type: "error", message: error.message ?? "Gagal memperbarui produk." });
      throw error;
    }
  };

  const handleDelete = async (property) => {
    const yakin = window.confirm(
      `Hapus "${property.title}"? Produk dihapus dari server simulasi dan daftar lokal.`
    );
    if (!yakin) return;
    try {
      await store.remove(property.id);
      if (editing?.id === property.id) setMode({ type: "create" });
      setNotice({ type: "success", message: `Produk "${property.title}" dihapus.` });
    } catch (error) {
      setNotice({
        type: "error",
        message: error.message ?? "Gagal menghapus produk. Data tidak diubah.",
      });
    }
  };

  const stats = [
    { label: "Total listing", value: properties.length },
    { label: "Baru ditambahkan", value: store.counts.created },
    { label: "Sudah diperbarui", value: store.counts.updated },
    { label: "Dihapus", value: store.counts.deleted },
  ];

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="CRUD produk"
        title="List Product"
        description="Tambah, ubah, dan hapus properti (POST/PUT/DELETE /products). Endpoint tulis Fake Store hanya simulasi, jadi hasil perubahan disimpan di perangkat ini agar tetap terlihat setelah refresh."
      />

      <div className="shell grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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

          {store.storageCorrupt && (
            <p
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[0.85rem] font-medium text-amber-800"
            >
              Data kelola tersimpan sebelumnya tidak bisa dibaca dan tidak ditimpa. Perubahan
              baru akan disimpan setelah Anda melakukan aksi berikutnya.
            </p>
          )}

          <Card className="overflow-hidden">
            <CardHeader
              title="Daftar listing"
              subtitle={
                list.loading
                  ? "Memuat dari /products…"
                  : `${properties.length} properti + perubahan lokal`
              }
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    store.reset();
                    setMode({ type: "create" });
                    setNotice({ type: "success", message: "Semua perubahan lokal direset." });
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </Button>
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
                          {property.kind ?? propertyLabel?.(property.category)} · {property.listingType} · {property.certificate}
                                                  </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone="brand">
                            {property.kind ?? propertyLabel?.(property.category) ?? property.category}
                          </Badge>
                          <span className="text-[0.75rem] font-semibold text-brand-700">
                            {formatRupiah(property.price, 1)}
                          </span>
                          {property.local && <Badge tone="success">baru</Badge>}
                          {store.overrides.updated[property.id] && (
                            <Badge tone="warning">diperbarui</Badge>
                          )}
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
                ? `PUT /products/${editing.id}`
                : "POST /products — kirim sebagai seller"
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
                Listing baru muncul paling atas dengan tanda &ldquo;baru&rdquo;.
              </p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
