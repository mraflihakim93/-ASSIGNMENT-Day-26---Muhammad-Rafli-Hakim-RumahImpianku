import { BadgeCheck, Star } from "lucide-react";
import SearchBar from "./SearchBar";
import { heroStats } from "../data/content";

const avatars = [
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80",
];

export default function Hero({ onSearch }) {
  return (
    <section
      id="home"
      className="relative bg-[radial-gradient(900px_460px_at_88%_-8%,rgba(27,111,216,0.13),transparent_62%),radial-gradient(620px_340px_at_-5%_35%,rgba(145,188,255,0.14),transparent_60%),linear-gradient(180deg,#f8fafd_0%,#ffffff_82%)] pb-14 pt-9 lg:pb-20 lg:pt-12"
    >
      <div className="shell grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-x-12 lg:gap-y-10">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2 pr-4 text-[0.8rem] font-semibold text-ink-soft shadow-soft">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-50 text-brand-600">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            3.180 keluarga sudah pindah lewat sini
          </span>

          <h1 className="mt-5 text-[clamp(2.3rem,4.2vw,3.7rem)] leading-[1.06] tracking-[-0.04em]">
            Cari rumah,
            <br />
            tanpa drama
            <span className="text-brand-600">.</span>
          </h1>

          <p className="mt-4 max-w-[34rem] text-[1.02rem] text-ink-soft">
            Lihat unit yang sudah kami cek ke lokasinya, bandingkan harganya dengan
            pasaran, lalu ngobrol langsung sama agen yang pegang rumah itu. Nggak
            ada call center yang nanya balik "mau cari apa ya, Kak?"
          </p>

          <dl className="mt-8 grid max-w-[30rem] grid-cols-3 gap-3">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-line bg-white/70 px-3.5 py-3 backdrop-blur-sm"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd
                  className={`font-display text-[1.3rem] font-extrabold tracking-tight ${
                    stat.tone === "brand" ? "text-brand-600" : "text-ink"
                  }`}
                >
                  {stat.value}
                </dd>
                <span className="text-[0.75rem] leading-tight text-ink-muted">
                  {stat.label}
                </span>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] pb-6">
          <div className="absolute -inset-3 -z-10 rounded-[32px] bg-gradient-to-br from-brand-200/50 via-brand-100/30 to-transparent blur-xl" />
          <div className="aspect-[16/11] overflow-hidden rounded-xl3 shadow-card lg:aspect-[4/4.2]">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
              alt="Rumah modern dengan taman"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute -bottom-1 left-2 flex animate-float items-center gap-3 rounded-xl2 bg-white p-2.5 pr-4 shadow-float lg:-left-6 lg:bottom-[54px]">
            <img
              src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=200&q=80"
              alt=""
              className="h-10 w-10 rounded-lg object-cover lg:h-[46px] lg:w-[46px]"
            />
            <div className="text-[0.8rem]">
              <strong className="block font-display text-[0.86rem] leading-snug">
                Rumah 2 lantai, Antapani
              </strong>
              <span className="text-[0.74rem] text-ink-muted">Bandung · 3 KT · 128 m²</span>
            </div>
            <em className="ml-auto font-display text-[0.82rem] font-extrabold not-italic text-brand-600">
              Rp 1,35 M
            </em>
          </div>

          <div className="absolute right-2 top-3 hidden animate-float-slow items-center gap-2.5 rounded-xl2 bg-white p-2.5 pr-3.5 shadow-float sm:flex lg:-right-4 lg:top-6">
            <div className="flex">
              {avatars.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="-ml-2.5 h-[30px] w-[30px] rounded-full border-2 border-white object-cover first:ml-0"
                />
              ))}
            </div>
            <div className="text-[0.8rem]">
              <strong className="flex items-center gap-1 font-display text-[0.88rem] leading-snug">
                4,9/5
                <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
              </strong>
              <span className="text-[0.72rem] text-ink-muted">dari 1.204 ulasan</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <SearchBar onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
