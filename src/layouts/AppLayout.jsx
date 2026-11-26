import { useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";

function GuardMessage({ title, description, action }) {
  return (
    <div className="shell flex min-h-[52vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-50 text-amber-600">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="text-[1.3rem]">{title}</h1>
      <p className="max-w-[42ch] text-[0.9rem] text-ink-soft">{description}</p>
      {action}
    </div>
  );
}

/**
 * Layout aplikasi: navbar + konten + footer.
 * Prop `protected` menandai halaman yang wajib login (protected route).
 */
export default function AppLayout({ children, protected: isProtected = false }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <Navbar activePath={location.pathname} />
      <main className="min-h-[60vh]">
        {isProtected && !isAuthenticated ? (
          <GuardMessage
            title="Halaman ini butuh login"
            description="Daftar penjual dan detail profil hanya bisa dibuka setelah masuk, supaya data kontak tidak disalahgunakan."
            action={
              <a
                href={`#/login?redirect=${encodeURIComponent(location.pathname)}`}
                className="btn-dark mt-2"
              >
                Masuk dulu
              </a>
            }
          />
        ) : (
          children
        )}
      </main>
      <Footer />
    </div>
  );
}
