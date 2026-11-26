import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Route yang wajib login (authorization berbasis token).
 * Belum punya token / token kedaluwarsa -> langsung dialihkan ke halaman login
 * beserta alasan (`reason=protected|expired`) dan tujuan semula (`redirect`).
 * Sumber kebenaran sesi hanya AuthContext, tidak membaca storage sendiri.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, expired } = useAuth();
  const location = useLocation();

  if (isAuthenticated) return children;

  const from = `${location.pathname}${location.search}`;
  const reason = expired ? "expired" : "protected";
  return (
    <Navigate
      to={`/login?redirect=${encodeURIComponent(from)}&reason=${reason}`}
      replace
    />
  );
}
