import { Navigate, useLocation } from "react-router-dom";
import { useAuth, ROLES } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, expired, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}`;
    const reason = expired ? "expired" : "protected";
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(from)}&reason=${reason}`}
        replace
      />
    );
  }

  if (role && user?.role !== role) {
    return <Navigate to="/akun" replace />;
  }

  return children;
}
