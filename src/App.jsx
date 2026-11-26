import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import HomePage from "./pages/HomePage";
import UsersPage from "./pages/UsersPage";
import UserDetailPage from "./pages/UserDetailPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import AuthPage from "./pages/AuthPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useAuth } from "./context/AuthContext";

function PublicOnly({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/users" replace />;
  return children;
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
          <AppLayout protected>
            <UsersPage />
          </AppLayout>
        }
      />

      <Route
        path="/users/:id"
        element={
          <AppLayout protected>
            <UserDetailPage />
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
