import { ArrowRight, BedDouble, Bath, Maximize2, Heart, MapPin } from "lucide-react";
import { useState } from "react";
import { residences } from "../data/content";
import AppLink from "./ui/AppLink";

function ResidenceCard({ item }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl2 border border-line bg-white transition duration-300 hover:-translate-y-1.5 hover:border-transparent hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-lg bg-brand-600 px-2.5 py-1 text-[0.68rem] font-bold text-white shadow-sm">
          {item.badge}
        </span>

        <button
          type="button"
          onClick={() => setSaved((prev) => !prev)}
          aria-pressed={saved}
          aria-label={saved ? "Hapus dari simpanan" : "Simpan properti"}
          className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/95 transition hover:scale-110 ${
            saved ? "text-rose-500" : "text-ink-soft"
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[0.84rem] font-medium text-ink-soft">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
            {item.location}
          </p>
          <span className="shrink-0 rounded-md bg-cloud px-2 py-0.5 text-[0.68rem] font-bold text-ink-soft">
            {item.tag}
          </span>
        </div>

        <p className="mt-2 font-display text-[1.3rem] font-extrabold tracking-tight text-ink">
          {item.price}
          {item.priceNote && (
            <span className="ml-1 text-[0.75rem] font-semibold text-brand-600">
              {item.priceNote}
            </span>
          )}
        </p>

        <ul className="mt-4 flex gap-4 border-t border-line pt-3.5 text-[0.8rem] text-ink-soft">
          <li className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-ink-muted" strokeWidth={1.7} aria-hidden="true" />
            {item.rooms} KT
          </li>
          <li className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-ink-muted" strokeWidth={1.7} aria-hidden="true" />
            {item.baths} KM
          </li>
          <li className="flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4 text-ink-muted" strokeWidth={1.7} aria-hidden="true" />
            {item.area}
          </li>
        </ul>
      </div>
    </article>
  );
}

export default function Residences() {
  return (
    <section id="residences" className="section bg-cloud">
      <div className="shell">
        <div className="mb-9 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Baru diperbarui</span>
            <h2 className="mt-3.5 max-w-[24ch] text-[clamp(1.7rem,2.9vw,2.4rem)]">
              Tiga yang paling sering ditanyakan minggu ini
            </h2>
            <p className="mt-3 max-w-[52ch] text-[0.94rem] text-ink-soft">
              Foto diambil oleh tim kami sendiri, bukan dari agen lain. Kalau
              unitnya sudah terjual, akan kami tandai di hari yang sama.
            </p>
          </div>

          <AppLink to="/products" className="link-arrow group">
            Lihat semua listing
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </AppLink>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {residences.map((item) => (
            <ResidenceCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
