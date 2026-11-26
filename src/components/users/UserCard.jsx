import { ArrowUpRight, MapPin, Briefcase } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import AppLink from "../ui/AppLink";
import { initials } from "../../utils/format";

export default function UserCard({ user, index = 0 }) {
  const fullName = user.name ?? `${user.firstName} ${user.lastName}`.trim();
  const role = user.role ?? "Agen";

  return (
    <Card interactive className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-line p-4">
        <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-50 text-[0.85rem] font-extrabold text-brand-700">
          {user.image ? (
            <img
              src={user.image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            initials(user.firstName, user.lastName)
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[0.92rem] font-bold text-ink">{fullName}</p>
          <p className="truncate text-[0.78rem] text-ink-muted">
            @{user.username ?? `agen${user.id}`} · {user.city ?? "Indonesia"}
          </p>
        </div>
        <Badge tone="brand" className="ml-auto shrink-0">
          {role}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="flex items-center gap-2 truncate text-[0.82rem] text-ink-soft">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <span className="truncate">{user.city ?? "Indonesia"}</span>
        </p>
        <p className="flex items-center gap-2 truncate text-[0.82rem] text-ink-soft">
          <Briefcase className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <span className="truncate">{user.title ?? "Agen properti"}</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
        <span className="text-[0.75rem] text-ink-muted">
          {user.city ?? "Indonesia"}
        </span>
        <AppLink
          to={`/users/${user.id}`}
          className="inline-flex items-center gap-1 text-[0.8rem] font-semibold text-brand-600 hover:underline"
          aria-label={`Lihat detail ${fullName}`}
        >
          Detail
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </AppLink>
      </div>
    </Card>
  );
}
