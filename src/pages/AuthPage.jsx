import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AuthForm from "../components/AuthForm";

const REASON_MESSAGE = {
  protected: "Halaman yang Anda tuju hanya bisa dibuka setelah masuk.",
  expired: "Sesi Anda sudah berakhir. Silakan masuk lagi untuk melanjutkan.",
};

export default function AuthPage({ mode = "login" }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const isRegister = mode === "register";

  const reason = REASON_MESSAGE[params.get("reason")] ?? null;
  const redirect = params.get("redirect");
  const redirectQuery = redirect ? `&redirect=${encodeURIComponent(redirect)}` : "";

  return (
    <section className="shell flex min-h-[calc(100vh-68px)] items-center justify-center py-12 lg:min-h-[calc(100vh-76px)] lg:py-16">
      <div className="w-full max-w-[420px]">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-6 inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke beranda
        </button>

        {reason && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[0.85rem] font-medium text-amber-800"
          >
            {reason}
          </p>
        )}

        <div className="rounded-xl3 border border-line bg-white p-6 shadow-lift lg:p-8">
          <span className="eyebrow">{isRegister ? "Akun baru" : "Selamat datang"}</span>
          <h1 className="mt-3 text-[clamp(1.5rem,3vw,2rem)]">
            {isRegister ? "Daftar akun" : "Masuk ke RumahImpian"}
          </h1>

          {!isRegister && (
            <p className="mt-4 flex items-start gap-2 text-[0.82rem] text-ink-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              Peran (pembeli/penjual) mengikuti akun Anda, tidak dipilih di halaman ini.
            </p>
          )}

          <div className="mt-6">
            <AuthForm key={mode} mode={mode} />
          </div>

          {!isRegister && (
            <div className="mt-4 rounded-xl bg-cloud p-3 text-[0.78rem] text-ink-soft">
              <p className="font-semibold text-ink">Akun contoh (Fake Store API)</p>
              <p>Penjual: john@gmail.com / m38rmF$</p>
              <p>Pembeli: morrison@gmail.com / 83r5^_</p>
            </div>
          )}

          <p className="mt-6 text-center text-[0.86rem] text-ink-muted">
            {isRegister ? (
              <>
                Sudah punya akun?{" "}
                <Link
                  to={`/login?${redirectQuery.replace(/^&/, "")}`}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  Masuk
                </Link>
              </>
            ) : (
              <>
                Belum punya akun?{" "}
                <Link
                  to={`/register?${redirectQuery.replace(/^&/, "")}`}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  Daftar gratis
                </Link>
              </>
            )}
          </p>
        </div>

        <Link
          to="/"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl2 border border-line bg-cloud px-4 py-3 transition hover:border-brand-600 hover:bg-brand-50"
        >
          <span>
            <span className="block text-[0.82rem] font-bold text-ink">Masih ingin melihat-lihat?</span>
            <span className="block text-[0.78rem] text-ink-muted">
              Pengunjung tetap bisa menjelajah katalog tanpa akun.
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
