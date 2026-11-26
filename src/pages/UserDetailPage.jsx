import { useParams } from "react-router-dom";
import {
  BadgeCheck,
  Briefcase,
  Clock,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { ErrorState, Spinner, EmptyState } from "../components/ui";
import AppLink from "../components/ui/AppLink";
import { useApi } from "../hooks";
import { userService } from "../services";
import { formatRupiah, initials } from "../utils/format";

export default function UserDetailPage() {
  const { id } = useParams();

  const profile = useApi(({ signal }) => userService.detail(id, { signal }), [id]);
  const listings = useApi(({ signal }) => userService.listings(id, { limit: 4, signal }), [id]);

  if (profile.loading) return <Spinner label="Memuat profil penjual…" />;

  if (profile.error) {
    return (
      <div className="shell py-12">
        <ErrorState
          title="Profil tidak bisa dibuka"
          message={
            profile.error.status === 404
              ? "Penjual dengan ID ini tidak ditemukan."
              : profile.error.message
          }
          onRetry={profile.reload}
        />
      </div>
    );
  }

  const agent = profile.data;
  const fullName = agent.name ?? `${agent.firstName} ${agent.lastName}`.trim();
  const properties = listings.data?.products ?? [];

  return (
    <div className="pb-16">
      <PageHeader
        backTo="/users"
        backLabel="Semua penjual"
        eyebrow="Profil penjual"
        title={fullName}
        description={agent.title ?? "Agen properti RumahImpian."}
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="brand">{agent.role ?? "Agen"}</Badge>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {agent.status?.verified ?? "Terverifikasi"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-cloud px-2 py-0.5 text-[0.72rem] font-semibold text-ink-soft">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {agent.city ?? "Indonesia"}
            </span>
            <span className="rounded-md bg-cloud px-2 py-0.5 text-[0.72rem] font-semibold text-ink-soft">
              ID #{agent.id}
            </span>
          </div>
        }
      />

      <div className="shell grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-max overflow-hidden">
          <div className="flex flex-col items-center gap-3 border-b border-line bg-brand-50/60 px-6 py-8 text-center">
            {agent.image ? (
              <img
                src={agent.image}
                alt={`Foto ${fullName}`}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-soft"
              />
            ) : (
              <span className="grid h-24 w-24 place-items-center rounded-full bg-white font-display text-2xl font-extrabold text-brand-700">
                {initials(agent.firstName, agent.lastName)}
              </span>
            )}
            <div>
              <p className="font-display text-[1.05rem] font-bold">{fullName}</p>
              <p className="text-[0.82rem] text-ink-muted">@{agent.username}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {(agent.speciality ?? []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-white px-2 py-0.5 text-[0.7rem] font-semibold text-brand-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <CardBody className="space-y-3 text-[0.86rem]">
            <Row icon={Mail} label="Email">{agent.email}</Row>
            <Row icon={Phone} label="Telepon">{agent.phone ?? "-"}</Row>
            <Row icon={MapPin} label="Wilayah">{agent.city ?? "Indonesia"}</Row>
            <Row icon={Clock} label="Respons">{agent.status?.responseTime ?? "Balas < 1 jam"}</Row>
            <Row icon={HeartHandshake} label="Pengalaman">
              {agent.status?.deals ?? "Agen aktif"}
            </Row>
            <Row icon={Briefcase} label="Kantor">{agent.company?.name ?? "RumahImpian"}</Row>
          </CardBody>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader title="Tentang agen" subtitle={agent.title ?? "Agen properti"} />
            <CardBody className="space-y-3 text-[0.88rem] text-ink-soft">
              <p>{agent.bio ?? "Agen RumahImpian siap membantu survei dan negosiasi."}</p>
              <p className="flex items-center gap-2 text-[0.82rem] text-ink-muted">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {agent.address?.address
                  ? `${agent.address.address}, ${agent.address.city}`
                  : agent.address?.city ?? "Indonesia"}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Properti yang ditangani"
              subtitle={
                listings.loading ? "Memuat properti…" : `${properties.length} unit terbaru`
              }
            />
            <CardBody>
              {listings.loading ? (
                <Spinner label="Memuat properti…" />
              ) : listings.error ? (
                <ErrorState message="Properti gagal dimuat." onRetry={listings.reload} />
              ) : properties.length === 0 ? (
                <EmptyState title="Belum ada properti" />
              ) : (
                <ul className="grid gap-3">
                  {properties.map((item) => (
                    <li key={item.id}>
                      <AppLink
                        to={`/products/${item.id}`}
                        className="flex items-center gap-3 rounded-xl border border-line p-2.5 transition hover:border-brand-600 hover:bg-brand-50/40"
                      >
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          className="h-14 w-16 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[0.86rem] font-bold text-ink">
                            {item.title}
                          </p>
                          <p className="flex items-center gap-1 text-[0.75rem] text-ink-muted">
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                            {item.location}
                          </p>
                        </div>
                        <span className="ml-auto shrink-0 text-[0.8rem] font-bold text-brand-700">
                          {formatRupiah(item.price, 1)}
                        </span>
                      </AppLink>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Cara kerja sama"
              subtitle="Supaya calon pembeli tahu apa yang didapat."
            />
            <CardBody>
              <ul className="grid gap-2.5 text-[0.86rem] text-ink-soft">
                {[
                  "Survei unit ditemani agen yang sama dari awal sampai akad.",
                  "Pengecekan sertifikat dan status unit sebelum tanda tangan.",
                  "Bantuan simulasi KPR dan pengurusan berkas.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <div className="flex flex-wrap gap-2">
            <AppLink to="/users" className="btn-outline">
              Kembali ke daftar
            </AppLink>
            <AppLink to="/products" className="btn-dark">
              Lihat katalog properti
            </AppLink>
          </div>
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
