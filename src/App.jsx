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
import NotFoundPage from "./pages/NotFoundPage";
import { useAuth } from "./context/AuthContext.jsx";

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
            <ProtectedRoute>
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
