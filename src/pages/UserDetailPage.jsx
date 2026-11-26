import { useParams } from "react-router-dom";
import { Building2, CalendarDays, GraduationCap, Mail, Phone, UserRound } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Card, { CardBody, CardHeader } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { ErrorState, Spinner, EmptyState } from "../components/ui";
import AppLink from "../components/ui/AppLink";
import { useApi } from "../hooks";
import { userService } from "../services";
import { formatDate, initials } from "../utils/format";

const roleTone = { admin: "brand", moderator: "warning", user: "neutral" };

export default function UserDetailPage() {
  const { id } = useParams();

  const profile = useApi(({ signal }) => userService.detail(id, { signal }), [id]);
  const todos = useApi(({ signal }) => userService.todos(id, { limit: 6, signal }), [id]);
  const posts = useApi(({ signal }) => userService.posts(id, { limit: 3, signal }), [id]);

  if (profile.loading) return <Spinner label="Memuat profil penjual…" />;

  if (profile.error) {
    return (
      <div className="shell py-12">
        <ErrorState
          title="Profil tidak bisa dibuka"
          message={
            profile.error.status === 404
              ? "Penjual dengan ID ini tidak ditemukan. Mungkin sudah dihapus."
              : profile.error.message
          }
          onRetry={profile.reload}
        />
      </div>
    );
  }

  const user = profile.data;
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const completedTodos = (todos.data?.todos ?? []).filter((item) => item.completed).length;

  return (
    <div className="pb-16">
      <PageHeader
        backTo="/users"
        backLabel="Semua penjual"
        eyebrow="Profil penjual"
        title={fullName}
        description={user.company?.title ?? "Belum ada keterangan jabatan."}
        meta={
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={roleTone[user.role] ?? "neutral"}>{user.role ?? "user"}</Badge>
            <span className="rounded-md bg-cloud px-2 py-0.5 text-[0.72rem] font-semibold text-ink-soft">
              ID #{user.id}
            </span>
            {user.address?.city && (
              <span className="rounded-md bg-cloud px-2 py-0.5 text-[0.72rem] font-semibold text-ink-soft">
                {user.address.city}, {user.address.state}
              </span>
            )}
          </div>
        }
      />

      <div className="shell grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-max overflow-hidden">
          <div className="flex flex-col items-center gap-3 border-b border-line bg-brand-50/60 px-6 py-8 text-center">
            {user.image ? (
              <img
                src={user.image}
                alt={`Foto ${fullName}`}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-soft"
              />
            ) : (
              <span className="grid h-24 w-24 place-items-center rounded-full bg-white font-display text-2xl font-extrabold text-brand-700">
                {initials(user.firstName, user.lastName)}
              </span>
            )}
            <div>
              <p className="font-display text-[1.05rem] font-bold">{fullName}</p>
              <p className="text-[0.82rem] text-ink-muted">@{user.username ?? user.id}</p>
            </div>
          </div>

          <CardBody className="space-y-3 text-[0.86rem]">
            <Row icon={Mail} label="Email">{user.email}</Row>
            <Row icon={Phone} label="Telepon">{user.phone ?? "-"}</Row>
            <Row icon={UserRound} label="Usia / gender">
              {user.age ?? "-"} tahun · {user.gender === "female" ? "Perempuan" : "Laki-laki"}
            </Row>
            <Row icon={CalendarDays} label="Tanggal lahir">{formatDate(user.birthDate)}</Row>
            <Row icon={Building2} label="Perusahaan">
              {user.company?.name ?? "-"}
            </Row>
            <Row icon={GraduationCap} label="Kampus">{user.university ?? "-"}</Row>
          </CardBody>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader
              title="Alamat"
              subtitle={user.address?.address ?? "Alamat tidak tersedia"}
            />
            <CardBody className="grid gap-2 text-[0.86rem] text-ink-soft sm:grid-cols-2">
              <p>Kota: {user.address?.city ?? "-"}</p>
              <p>Negara bagian: {user.address?.state ?? "-"}</p>
              <p>Kode pos: {user.address?.postalCode ?? "-"}</p>
              <p>Negara: {user.address?.country ?? "-"}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Daftar tugas"
              subtitle={
                todos.loading
                  ? "Memuat tugas…"
                  : `${completedTodos} dari ${todos.data?.total ?? 0} selesai`
              }
            />
            <CardBody>
              {todos.loading ? (
                <Spinner label="Memuat tugas…" />
              ) : todos.error ? (
                <ErrorState message="Tugas gagal dimuat." onRetry={todos.reload} />
              ) : (todos.data?.todos ?? []).length === 0 ? (
                <EmptyState title="Belum ada tugas" description="Penjual ini belum punya tugas." />
              ) : (
                <ul className="grid gap-2.5">
                  {todos.data.todos.map((todo) => (
                    <li
                      key={todo.id}
                      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[0.86rem] ${
                        todo.completed
                          ? "border-emerald-100 bg-emerald-50/60 text-ink-soft"
                          : "border-line bg-white text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[0.6rem] font-bold ${
                          todo.completed
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-ink-muted text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span className={todo.completed ? "line-through" : ""}>{todo.todo}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Artikel penjual" subtitle="Sedikit cuplikan dari tulisan terbarunya." />
            <CardBody>
              {posts.loading ? (
                <Spinner label="Memuat artikel…" />
              ) : (posts.data?.posts ?? []).length === 0 ? (
                <EmptyState title="Belum ada artikel" />
              ) : (
                <ul className="grid gap-3">
                  {posts.data.posts.map((post) => (
                    <li key={post.id} className="rounded-xl border border-line p-3.5">
                      <p className="text-[0.88rem] font-bold capitalize text-ink">{post.title}</p>
                      <p className="mt-1 line-clamp-2 text-[0.82rem] text-ink-soft">{post.body}</p>
                    </li>
                  ))}
                </ul>
              )}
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
        <p className="truncate text-[0.86rem] text-ink">{children}</p>
      </div>
    </div>
  );
}
