import { useState } from "react";
import { MessageCircle, HelpCircle } from "lucide-react";

export default function HelpSection({ highlight = false }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setEmail("");
    window.setTimeout(() => setSent(false), 2000);
  };

  return (
    <section id="contact" className={`section bg-cloud ${highlight ? "ring-2 ring-inset ring-brand-200/60" : ""}`}>
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-8 rounded-xl3 bg-brand-600 px-6 py-10 text-white md:px-12 md:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.12em]">
              Ada yang ditanyakan?
            </span>
            <h2 className="mt-4 text-[clamp(1.6rem,2.6vw,2.2rem)] text-white">
              Dapatkan bantuan dari kami
            </h2>
            <p className="mt-3 max-w-[38ch] text-[0.94rem] text-white/80">
              Bukan bot. Yang balas orang yang memang pegang listing di kota Anda,
              biasanya dalam 2–3 jam di hari kerja.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href="#"
              className="flex items-center gap-3.5 rounded-xl bg-white px-5 py-[15px] text-[0.9rem] font-semibold text-ink transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-600">
                <MessageCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
              Chat langsung dengan tim dukungan
            </a>

            <a
              href="#"
              className="flex items-center gap-3.5 rounded-xl bg-white px-5 py-[15px] text-[0.9rem] font-semibold text-ink transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-600">
                <HelpCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
              Baca 12 pertanyaan yang sering muncul
            </a>

            <form
              onSubmit={submit}
              className="mt-1 flex flex-col gap-2 rounded-xl bg-white p-1.5 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Masukkan alamat email Anda..."
                aria-label="Alamat email"
                className="min-w-0 flex-1 rounded-lg border-0 bg-transparent px-3.5 py-2.5 text-[0.9rem] text-ink outline-none placeholder:text-ink-muted"
              />
              <button
                type="submit"
                disabled={sent}
                className="rounded-lg bg-brand-600 px-6 py-2.5 text-[0.86rem] font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {sent ? "Terkirim" : "Kirim"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
