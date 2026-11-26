import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Layout aplikasi: navbar + konten + footer.
 * Proteksi halaman login dilakukan oleh <ProtectedRoute> di dalam <main>.
 */
export default function AppLayout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <Navbar activePath={location.pathname} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </div>
  );
}
