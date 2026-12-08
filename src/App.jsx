import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage";
import UsersPage from "./pages/UsersPage";
import UserDetailPage from "./pages/UserDetailPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ManageProductsPage from "./pages/ManageProductsPage";
import AuthPage from "./pages/AuthPage";
import AccountPage from "./pages/AccountPage";
import GuestPage from "./pages/GuestPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useAuth, ROLES } from "./context/AuthContext.jsx";

function PublicOnly({ children, to = "/" }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to={to} replace />;
  return children;
}

/** Pintu masuk tunggal: semua peran (pembeli/penjual) memakai halaman ini. */
function EntryRedirect() {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? "/" : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppLayout>
            <HomePage />
          </AppLayout>
        }
      />

      <Route
        path="/users"
        element={
          <AppLayout>
            <ProtectedRoute>
              <UsersPage />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      <Route
        path="/users/:id"
        element={
          <AppLayout>
            <ProtectedRoute>
              <UserDetailPage />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      <Route
        path="/akun"
        element={
          <AppLayout>
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      <Route
        path="/selamat-datang"
        element={
          <AppLayout>
            <PublicOnly to="/">
              <GuestPage />
            </PublicOnly>
          </AppLayout>
        }
      />

      <Route
        path="/products"
        element={
          <AppLayout>
            <ProductsPage />
          </AppLayout>
        }
      />

      <Route
        path="/products/:id"
        element={
          <AppLayout>
            <ProductDetailPage />
          </AppLayout>
        }
      />

      <Route
        path="/products/manage"
        element={
          <AppLayout>
            <ProtectedRoute role={ROLES.SELLER}>
              <ManageProductsPage />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      <Route
        path="/login"
        element={
          <AppLayout>
            <PublicOnly>
              <AuthPage mode="login" />
            </PublicOnly>
          </AppLayout>
        }
      />

      <Route
        path="/register"
        element={
          <AppLayout>
            <PublicOnly>
              <AuthPage mode="register" />
            </PublicOnly>
          </AppLayout>
        }
      />

      {/* Alias lama: diarahkan ke satu pintu masuk. */}
      <Route path="/masuk" element={<EntryRedirect />} />
      <Route path="/penjual" element={<EntryRedirect />} />
      <Route path="/pembeli" element={<EntryRedirect />} />

      <Route
        path="/contact"
        element={
          <AppLayout>
            <HomePage section="contact" />
          </AppLayout>
        }
      />

      <Route
        path="*"
        element={
          <AppLayout>
            <NotFoundPage />
          </AppLayout>
        }
      />
    </Routes>
  );
}
