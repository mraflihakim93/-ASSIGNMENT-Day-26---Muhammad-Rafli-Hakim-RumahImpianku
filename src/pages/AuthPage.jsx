import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AuthForm from "../components/AuthForm";

const copy = {
  login: {
    title: "Masuk ke akun Anda",
    subtitle:
      "Setelah masuk, daftar penjual beserta kontak mereka terbuka. Data disimpan di perangkat Anda, jadi tidak perlu login ulang tiap buka tab.",
    points: [
      "Token dikirim lewat header Authorization di setiap request.",
      "Akun demo: emilys / emilyspass.",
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
      "Setelah daftar, Anda langsung bisa masuk.",
      "Password tidak pernah disimpan di sisi aplikasi.",
    ],
    linkText: "Sudah punya akun?",
    linkLabel: "Masuk saja",
    linkTo: "/login",
  },
};

export default function AuthPage({ mode = "login" }) {
  const content = copy[mode] ?? copy.login;
  const navigate = useNavigate();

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
