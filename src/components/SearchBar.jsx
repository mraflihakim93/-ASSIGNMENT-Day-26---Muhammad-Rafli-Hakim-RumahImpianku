import { useState } from "react";
import { MapPin, Search, ChevronDown } from "lucide-react";
import { priceRanges, propertyTypes } from "../data/content";

export default function SearchBar({ onSearch }) {
  const [location, setLocation] = useState("");
  const [type, setType] = useState(propertyTypes[0]);
  const [price, setPrice] = useState(priceRanges[0]);

  const submit = (event) => {
    event.preventDefault();
    onSearch?.({ location, type, price });
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Pencarian properti"
      className="mx-auto w-full max-w-[1066px] rounded-2xl border border-line bg-white p-2.5 shadow-card"
    >
      <div className="grid gap-1 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_auto]">
        <label className="flex cursor-text flex-col justify-center gap-0.5 rounded-xl px-4 py-2.5 transition-colors focus-within:bg-cloud md:col-span-2 lg:col-span-1 lg:px-[18px]">
          <span className="field-label">Lokasi</span>
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            <input
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Jakarta Selatan, DKI Jakarta"
              className="field-control"
            />
          </span>
        </label>

        <label className="flex cursor-pointer flex-col justify-center gap-0.5 rounded-xl border-t border-line px-4 py-2.5 transition-colors focus-within:bg-cloud md:border-t-0 md:border-l lg:px-[18px]">
          <span className="field-label">Tipe</span>
          <span className="flex items-center gap-1">
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="field-control pr-4"
            >
              {propertyTypes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none -ml-4 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
          </span>
        </label>

        <label className="flex cursor-pointer flex-col justify-center gap-0.5 rounded-xl border-t border-line px-4 py-2.5 transition-colors focus-within:bg-cloud md:border-t-0 md:border-l lg:px-[18px]">
          <span className="field-label">Rentang Harga</span>
          <span className="flex items-center gap-1">
            <select
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="field-control pr-4"
            >
              {priceRanges.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none -ml-4 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
          </span>
        </label>

        <button
          type="submit"
          aria-label="Cari properti"
          className="mt-1 grid h-12 w-full place-items-center rounded-xl bg-brand-600 text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-700 md:col-span-2 md:mt-0 lg:col-span-1 lg:w-[54px] lg:self-stretch"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
