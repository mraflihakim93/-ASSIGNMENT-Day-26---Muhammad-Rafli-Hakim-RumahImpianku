import { ShieldCheck } from "lucide-react";
import { partnerLogos } from "../data/content";

export default function Partners() {
  return (
    <section className="border-b border-line bg-white py-6">
      <div className="shell flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
        <p className="text-[0.8rem] font-semibold text-ink-muted">
          Listing kami juga tampil di
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {partnerLogos.map((name) => (
            <li
              key={name}
              className="font-display text-[1rem] font-extrabold tracking-tight text-[#c3cad5] transition-colors hover:text-ink-soft"
            >
              {name}
            </li>
          ))}
        </ul>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[0.72rem] font-bold text-brand-700">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Listing terverifikasi
        </span>
      </div>
    </section>
  );
}
