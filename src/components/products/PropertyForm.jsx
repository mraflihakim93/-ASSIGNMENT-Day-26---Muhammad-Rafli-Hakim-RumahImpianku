import { useState } from "react";
import { Button, Input } from "../ui";
import { propertyCategories, propertyLabel } from "../../services";
import { LISTING_TYPES, PROPERTY_CATALOG } from "../../data/storeTheme";

const EMPTY = {
  title: "",
  category: "rumah",
  location: "",
  listingType: "Dijual",
  price: "",
  bedrooms: "",
  bathrooms: "",
  area: "",
  certificate: "SHM",
  description: "",
  image: PROPERTY_CATALOG[0]?.image ?? "",
};

const IMAGE_OPTIONS = [...new Map(PROPERTY_CATALOG.map((item) => [item.image, item])).values()]
  .slice(0, 8)
  .map((item) => ({ value: item.image, label: `${propertyLabel(item.category)} — ${item.location}` }));

function toForm(listing) {
  if (!listing) return EMPTY;
  return {
    title: listing.title ?? "",
    category: listing.category ?? "rumah",
    location: listing.location ?? "",
    listingType: listing.listingType ?? "Dijual",
    price: listing.price ? String(listing.price) : "",
    bedrooms: String(listing.bedrooms ?? ""),
    bathrooms: String(listing.bathrooms ?? ""),
    area: String(listing.area ?? ""),
    certificate: listing.certificate ?? "SHM",
    description: listing.description ?? "",
    image: listing.image ?? EMPTY.image,
  };
}

function toPayload(values) {
  return {
    title: values.title.trim(),
    category: values.category,
    kind: propertyLabel(values.category),
    location: values.location.trim(),
    listingType: values.listingType,
    price: Math.round(Number(values.price) || 0),
    bedrooms: Number(values.bedrooms) || 0,
    bathrooms: Number(values.bathrooms) || 0,
    area: Number(values.area) || 0,
    certificate: values.certificate,
    description: values.description.trim(),
    image: values.image,
  };
}

function validate(values) {
  const errors = {};
  if (values.title.trim().length < 4) errors.title = "Judul minimal 4 karakter.";
  if (values.location.trim().length < 3) errors.location = "Lokasi wajib diisi.";
  if (!(Number(values.price) > 0)) errors.price = "Harga harus lebih dari 0.";
  if (!(Number(values.area) > 0)) errors.area = "Luas bangunan harus lebih dari 0.";
  if (values.description.trim().length < 10) {
    errors.description = "Deskripsi minimal 10 karakter.";
  }
  return errors;
}

export default function PropertyForm({ initial, onSubmit, onCancel, submitLabel = "Simpan" }) {
  const [values, setValues] = useState(() => toForm(initial));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus({ type: "error", message: "Ada isian yang belum sesuai." });
      return;
    }
    setSubmitting(true);
    setStatus(null);
    try {
      await onSubmit(toPayload(values));
      setStatus({ type: "success", message: "Data properti tersimpan." });
      if (!initial) setValues(EMPTY);
    } catch (error) {
      setStatus({ type: "error", message: error.message ?? "Gagal menyimpan data." });
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass =
    "rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.9rem] text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <Input
        label="Judul properti"
        value={values.title}
        onChange={update("title")}
        error={errors.title}
        placeholder="Rumah 2 Lantai Modern di Antapani"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.82rem] font-semibold text-ink">Jenis properti</span>
          <select value={values.category} onChange={update("category")} className={selectClass}>
            {propertyCategories.map((slug) => (
              <option key={slug} value={slug}>
                {LISTING_TYPES[slug]?.unit ?? propertyLabel(slug)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[0.82rem] font-semibold text-ink">Status penawaran</span>
          <select value={values.listingType} onChange={update("listingType")} className={selectClass}>
            <option value="Dijual">Dijual</option>
            <option value="Disewa">Disewa</option>
          </select>
        </label>
      </div>

      <Input
        label="Lokasi"
        value={values.location}
        onChange={update("location")}
        error={errors.location}
        placeholder="Antapani, Bandung"
      />

      <Input
        label="Harga (Rp)"
        type="number"
        min="0"
        value={values.price}
        onChange={update("price")}
        error={errors.price}
        placeholder="1350000000"
        hint="Tanpa titik/koma. Contoh: 1350000000 untuk Rp 1,35 M."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Kamar tidur"
          type="number"
          min="0"
          value={values.bedrooms}
          onChange={update("bedrooms")}
          error={errors.bedrooms}
          placeholder="3"
        />
        <Input
          label="Kamar mandi"
          type="number"
          min="0"
          value={values.bathrooms}
          onChange={update("bathrooms")}
          error={errors.bathrooms}
          placeholder="2"
        />
        <Input
          label="Luas (m²)"
          type="number"
          min="0"
          value={values.area}
          onChange={update("area")}
          error={errors.area}
          placeholder="128"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.82rem] font-semibold text-ink">Sertifikat</span>
          <select value={values.certificate} onChange={update("certificate")} className={selectClass}>
            {["SHM", "HGB", "Strata", "AJB"].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[0.82rem] font-semibold text-ink">Foto properti</span>
          <select
            value={values.image}
            onChange={update("image")}
            className={selectClass}
            aria-label="Pilih foto properti"
          >
            {IMAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[0.82rem] font-semibold text-ink">Deskripsi</span>
        <textarea
          value={values.description}
          onChange={update("description")}
          rows={4}
          aria-invalid={Boolean(errors.description)}
          className={`rounded-xl border bg-white px-3.5 py-2.5 text-[0.9rem] text-ink outline-none focus:ring-2 focus:ring-brand-500/15 ${
            errors.description ? "border-rose-400" : "border-line focus:border-brand-500"
          }`}
          placeholder="Ceritakan kondisi unit, akses, dan keunggulannya."
        />
        {errors.description && (
          <span className="text-[0.78rem] font-medium text-rose-600">{errors.description}</span>
        )}
      </label>

      {status && (
        <p
          role={status.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-[0.85rem] font-medium ${
            status.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {status.message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}
