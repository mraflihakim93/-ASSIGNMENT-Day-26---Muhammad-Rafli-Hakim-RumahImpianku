import { Home, Users } from "lucide-react";
import AppLink from "../components/ui/AppLink";

export default function NotFoundPage() {
  return (
    <section className="shell flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="font-display text-[3rem] font-extrabold text-brand-600">404</span>
      <h1 className="text-[1.3rem]">Halaman tidak ditemukan</h1>
      <p className="max-w-[42ch] text-[0.9rem] text-ink-soft">
        Alamat yang Anda buka tidak ada. Mungkin salah ketik, atau halamannya sudah
        dipindahkan.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <AppLink to="/" className="btn-dark inline-flex items-center gap-2">
          <Home className="h-4 w-4" aria-hidden="true" />
          Beranda
        </AppLink>
        <AppLink to="/users" className="btn-outline inline-flex items-center gap-2">
          <Users className="h-4 w-4" aria-hidden="true" />
          Daftar penjual
        </AppLink>
      </div>
    </section>
  );
}
