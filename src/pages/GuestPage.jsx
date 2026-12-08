import {
  Building2,
  FileCheck2,
  Headset,
  Lock,
  LogIn,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import AppLink from "../components/ui/AppLink";
import { realStories, testimonials } from "../data/content";
import { formatRupiah } from "../utils/format";

const steps = [
  {
    icon: Search,
    title: "Telusuri katalog",
    description: "Lihat rumah, apartemen, villa, dan ruko tanpa perlu membuat akun.",
  },
  {
    icon: FileCheck2,
    title: "Pelajari detailnya",
    description: "Cek harga, lokasi, dan status unit dari halaman produk.",
  },
  {
    icon: UserPlus,
    title: "Daftar bila siap",
    description: "Akun membuka daftar penjual lengkap beserta cara menghubungi mereka.",
  },
];

const highlights = [
  { icon: ShieldCheck, label: "Listing diverifikasi", value: "Sebelum tayang" },
  { icon: Headset, label: "Respons tim", value: "Hari yang sama" },
  { icon: Sparkles, label: "Biaya transparan", value: "Disebut di awal" },
];

const locked = [
  "Daftar penjual dan kontak agen.",
  "Halaman kelola listing untuk pemilik properti.",
  "Ringkasan akun dan pengaturan sesi.",
];

export default function GuestPage() {
  const quote = testimonials[0];

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Untuk pengunjung"
        title="Selamat datang di RumahImpian"
        description="Anda sedang menjelajah sebagai pengguna luar. Anda tetap bisa melihat katalog dan detail properti — masuk hanya diperlukan untuk fitur yang terkait akun."
      />

      <div className="shell grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          <div className="rounded-xl3 border border-line bg-gradient-to-br from-brand-50 to-white p-6 lg:p-8">
            <h2 className="text-[1.15rem]">Mulai dari mana?</h2>
            <p className="mt-1.5 max-w-[52ch] text-[0.88rem] text-ink-soft">
              Tiga langkah singkat sebelum Anda memutuskan untuk membuat akun.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <div key={title} className="rounded-xl2 border border-line bg-white p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="text-[0.75rem] font-bold text-ink-muted">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-[0.9rem]">{title}</h3>
                  <p className="mt-1 text-[0.8rem] text-ink-soft">{description}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <AppLink to="/products" className="btn-dark">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Lihat katalog properti
              </AppLink>
              <AppLink to="/login" className="btn-outline">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Masuk / daftar akun
              </AppLink>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, label, value }) => (
              <Card key={label} className="p-4">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-cloud text-brand-600">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <p className="mt-3 text-[0.95rem] font-bold text-ink">{value}</p>
                <p className="text-[0.8rem] text-ink-muted">{label}</p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader title="Dari pengguna lain" subtitle="Cerita singkat sebelum mereka bergabung." />
            <CardBody className="grid gap-3">
              {realStories.map((story) => (
                <div
                  key={story.id}
                  className="rounded-xl border border-line px-4 py-3 text-[0.86rem]"
                >
                  <p className="font-semibold text-ink">
                    {story.who} · {story.what}
                  </p>
                  <p className="mt-0.5 text-ink-soft">{story.note}</p>
                </div>
              ))}
            </CardBody>
          </Card>

          {quote && (
            <Card className="overflow-hidden">
              <CardBody className="flex items-start gap-3">
                <img
                  src={quote.avatar}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div>
                  <p className="text-[0.9rem] text-ink-soft">“{quote.quote}”</p>
                  <p className="mt-2 text-[0.8rem] font-semibold text-ink">
                    {quote.name} · {quote.city}
                  </p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        <div className="grid h-max gap-6">
          <Card>
            <CardHeader title="Buka sebagai anggota" subtitle="Satu pintu masuk untuk semua akun." />
            <CardBody className="grid gap-2">
              <AppLink to="/login" className="btn-dark w-full">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Masuk
              </AppLink>
              <AppLink to="/register" className="btn-outline w-full">
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Buat akun
              </AppLink>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Setelah masuk" subtitle="Yang terbuka untuk anggota." />
            <CardBody>
              <ul className="grid gap-2.5 text-[0.85rem] text-ink-soft">
                {locked.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Lock
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Contoh harga pasar" subtitle="Rata-rata listing terbaru." />
            <CardBody>
              <ul className="grid gap-3 text-[0.86rem]">
                {[
                  { label: "Mulai dari", value: formatRupiah(35000, 1) },
                  { label: "Nilai tertinggi", value: formatRupiah(1000000, 1) },
                  { label: "Kisaran umum", value: `${formatRupiah(150000, 1)} – ${formatRupiah(600000, 1)}` },
                ].map((row) => (
                  <li key={row.label} className="flex items-baseline justify-between gap-3">
                    <span className="text-ink-muted">{row.label}</span>
                    <span className="font-semibold text-ink">{row.value}</span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
