import { MapPin, Quote } from "lucide-react";
import { testimonials, realStories } from "../data/content";

function TestimonialCard({ name, city, rating, avatar, quote }) {
  return (
    <figure className="card card-hover m-0 flex flex-col p-6">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <img
          src={avatar}
          alt=""
          loading="lazy"
          className="h-11 w-11 rounded-full object-cover ring-2 ring-brand-50"
        />
        <div>
          <strong className="block text-[0.9rem] font-bold">{name}</strong>
          <span className="text-[0.78rem] text-ink-muted">{city}</span>
        </div>
        <em className="ml-auto flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[0.78rem] font-bold not-italic text-amber-700">
          {rating}
        </em>
      </div>

      <blockquote className="mt-4 text-[0.93rem] leading-[1.75] text-ink-soft">
        “{quote}”
      </blockquote>
    </figure>
  );
}

export default function Testimonials() {
  return (
    <section id="agents" className="section bg-white">
      <div className="shell">
        <div className="mb-9 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Cerita klien</span>
            <h2 className="mt-3.5 max-w-[24ch] text-[clamp(1.7rem,2.9vw,2.4rem)]">
              Bukan pujian, tapi catatan mereka
            </h2>
            <p className="mt-3 max-w-[52ch] text-[0.94rem] text-ink-soft">
              Kami minta izin dulu sebelum menampilkan nama. Yang ini sengaja ditulis apa
              adanya, termasuk bagian yang bikin ribet.
            </p>
          </div>

          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-brand-600 hover:underline"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Lihat kasus di kota Anda
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <TestimonialCard key={item.id} {...item} />
          ))}
        </div>

        <div className="mt-6 rounded-xl2 border border-dashed border-line bg-cloud p-5 md:p-6">
          <div className="flex items-center gap-2 text-[0.78rem] font-bold uppercase tracking-[0.1em] text-ink-muted">
            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
            Catatan singkat dari tim
          </div>

          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {realStories.map((story) => (
              <li key={story.id} className="border-l-2 border-brand-200 pl-3.5">
                <p className="text-[0.86rem] font-bold text-ink">{story.who}</p>
                <p className="text-[0.82rem] text-ink-soft">{story.what}</p>
                <p className="mt-1 text-[0.78rem] italic text-ink-muted">{story.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
