import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AuthForm from "../components/AuthForm";

const copy = {
  login: {
    title: "Masuk ke akun Anda",
    subtitle:
      "Setelah masuk, daftar penjual beserta kontak mereka terbuka. Data disimpan di perangkat Anda, jadi tidak perlu login ulang tiap buka tab.",
    points: [
      "Token dikirim lewat header Authorization di setiap request.",
      "Akun demo Fake Store: johnd / m38rmF$ (akun dari API), atau pakai tombol demo.",
    ],
    linkText: "Belum punya akun?",
    linkLabel: "Daftar gratis",
    linkTo: "/register",
  },
  register: {
    title: "Buat akun baru",
    subtitle:
      "Kurang dari satu menit. Cukup nama, email, dan password — tidak ada biaya sama sekali.",
    points: [
      "Setelah daftar, Anda bisa langsung masuk dengan akun yang baru dibuat.",
      "Password tidak pernah disimpan di sisi aplikasi.",
    ],
    linkText: "Sudah punya akun?",
    linkLabel: "Masuk saja",
    linkTo: "/login",
  },
};

const REASON_MESSAGE = {
  protected: "Halaman yang Anda tuju hanya bisa dibuka setelah masuk.",
  expired: "Sesi Anda sudah berakhir. Silakan masuk lagi untuk melanjutkan.",
};

export default function AuthPage({ mode = "login" }) {
  const content = copy[mode] ?? copy.login;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reason = REASON_MESSAGE[params.get("reason")] ?? null;

  return (
    <section className="shell grid gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-16">
      <div className="order-2 lg:order-1">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-6 inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke beranda
        </button>

        {reason && mode === "login" && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[0.85rem] font-medium text-amber-800"
          >
            {reason}
          </p>
        )}

        <span className="eyebrow">{mode === "login" ? "Selamat datang lagi" : "Akun baru"}</span>
        <h1 className="mt-3 text-[clamp(1.6rem,3vw,2.2rem)]">{content.title}</h1>
        <p className="mt-3 max-w-[44ch] text-[0.95rem] text-ink-soft">{content.subtitle}</p>

        <ul className="mt-6 grid gap-2.5 text-[0.86rem] text-ink-soft">
          {content.points.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                aria-hidden="true"
              />
              {point}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[0.86rem] text-ink-muted">
          {content.linkText}{" "}
          <Link to={content.linkTo} className="font-semibold text-brand-600 hover:underline">
            {content.linkLabel}
          </Link>
        </p>
      </div>

      <div className="order-1 rounded-xl3 border border-line bg-white p-6 shadow-lift lg:order-2 lg:p-8">
        <AuthForm mode={mode} />
      </div>
    </section>
  );
}
