import {
  BadgeCheck,
  Building2,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  PlusCircle,
  UserRound,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import AppLink from "../components/ui/AppLink";
import { useAuth, ROLES } from "../context/AuthContext.jsx";
import { initials } from "../utils/format";

const shortcuts = [
  {
    to: "/products",
    icon: Building2,
    title: "Jelajahi katalog",
    description: "Lihat seluruh properti yang sedang dipasarkan.",
  },
  {
    to: "/akun",
    icon: UserRound,
    title: "Profil saya",
    description: "Ringkasan akun dan status sesi Anda.",
  },
];

const sellerShortcuts = [
  {
    to: "/products/manage",
    icon: LayoutGrid,
    title: "Kelola listing",
    description: "Tambah, ubah, dan hapus properti yang Anda pasang.",
  },
  {
    to: "/products",
    icon: Building2,
    title: "Lihat katalog",
    description: "Pantau properti lain yang sedang dipasarkan.",
  },
  {
    to: "/akun",
    icon: UserRound,
    title: "Profil penjual",
    description: "Ringkasan akun dan status sesi Anda.",
  },
];

const checklist = [
  "Lengkapi foto dan legalitas sebelum listing tayang.",
  "Balas calon pembeli di hari yang sama agar tetap unggul.",
  "Perbarui harga bila ada perubahan agar tidak menyesatkan.",
];

export default function AccountPage() {
  const { user, logout } = useAuth();

  const firstName = user?.firstName ?? "";
  const lastName = user?.lastName ?? "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || user?.email || "Pengguna";
  const isSeller = user?.role === ROLES.SELLER;
  const activeShortcuts = isSeller ? sellerShortcuts : shortcuts;

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow={isSeller ? "Akun penjual" : "Area pembeli"}
        title={`Halo, ${firstName || fullName}`}
        description={
          isSeller
            ? "Ini akun penjual Anda: ringkasan profil, akses cepat ke kelola listing, dan pengaturan sesi."
            : "Ini halaman akun Anda: ringkasan profil, akses cepat ke katalog, dan pengaturan sesi."
        }
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={isSeller ? "success" : "brand"}>
              {isSeller ? ROLES.SELLER : ROLES.BUYER}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Sesi aktif
            </span>
            <span className="rounded-md bg-cloud px-2 py-0.5 text-[0.72rem] font-semibold text-ink-soft">
              {user?.email ?? "pengguna"}
            </span>
          </div>
        }
      />

      <div className="shell grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-max overflow-hidden">
          <div className="flex flex-col items-center gap-3 border-b border-line bg-brand-50/60 px-6 py-8 text-center">
            {user?.image ? (
              <img
                src={user.image}
                alt={`Foto ${fullName}`}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-soft"
              />
            ) : (
              <span className="grid h-24 w-24 place-items-center rounded-full bg-white font-display text-2xl font-extrabold text-brand-700">
                {initials(firstName, lastName)}
              </span>
            )}
            <div>
              <p className="font-display text-[1.05rem] font-bold">{fullName}</p>
              <p className="text-[0.82rem] text-ink-muted">{user?.email ?? "pengguna"}</p>
            </div>
          </div>

          <CardBody className="space-y-3 text-[0.86rem]">
            <Row icon={Mail} label="Email">
              {user?.email || "-"}
            </Row>
            <Row icon={UserRound} label="Email akun">
              {user?.email ?? "pengguna"}
            </Row>
            <Row icon={MapPin} label="Peran">{isSeller ? ROLES.SELLER : ROLES.BUYER}</Row>
          </CardBody>
        </Card>

        <div className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {activeShortcuts.map(({ to, icon: Icon, title, description }) => (
              <AppLink
                key={to}
                to={to}
                className="group flex flex-col gap-2 rounded-xl2 border border-line bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lift"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-[0.95rem]">{title}</h3>
                <p className="text-[0.8rem] text-ink-soft">{description}</p>
              </AppLink>
            ))}
          </div>

          <Card>
            <CardHeader
              title="Rencana Anda dalam akun"
              subtitle="Tiga hal yang paling sering diabaikan pemilik listing."
              action={
                isSeller ? (
                  <AppLink to="/products/manage" className="link-arrow">
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Tambah listing
                  </AppLink>
                ) : undefined
              }
            />
            <CardBody>
              <ul className="grid gap-2.5 text-[0.86rem] text-ink-soft">
                {checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <BadgeCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Sesi" subtitle="Sesi tersimpan di perangkat ini." />
            <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.86rem] text-ink-soft">
                Keluar akan mengakhiri sesi saat ini. Anda perlu masuk lagi untuk membuka halaman penjual.
              </p>
              <button type="button" onClick={logout} className="btn-outline shrink-0">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar dari akun
              </button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[0.72rem] font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </p>
        <p className="break-words text-ink">{children}</p>
      </div>
    </div>
  );
}
