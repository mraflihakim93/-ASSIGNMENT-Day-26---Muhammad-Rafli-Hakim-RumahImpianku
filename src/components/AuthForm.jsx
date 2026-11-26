import { useState } from "react";
import { Lock, Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Input } from "./ui";

const DEMO = { username: "emilys", password: "emilyspass" };

function StatusBanner({ status }) {
  if (!status.type) return null;
  const isError = status.type === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-[0.85rem] font-medium ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      {status.message}
    </p>
  );
}

export default function AuthForm({ mode = "login" }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/users";

  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: null, message: "" });
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!isLogin) {
      if (values.firstName.trim().length < 2) next.firstName = "Nama depan minimal 2 huruf.";
      if (values.lastName.trim().length < 2) next.lastName = "Nama belakang minimal 2 huruf.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        next.email = "Format email belum benar.";
      }
    }
    if (values.username.trim().length < 4) next.username = "Username minimal 4 karakter.";
    if (values.password.length < 6) next.password = "Password minimal 6 karakter.";
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ type: "error", message: "Ada isian yang belum sesuai." });
      return;
    }

    setSubmitting(true);
    setStatus({ type: null, message: "" });

    try {
      if (isLogin) {
        const data = await login({
          username: values.username,
          password: values.password,
        });
        setStatus({
          type: "success",
          message: `Masuk sebagai ${data.firstName} ${data.lastName}. Mengalihkan…`,
        });
        window.setTimeout(() => navigate(redirectTo, { replace: true }), 600);
      } else {
        const data = await register(values);
        setStatus({
          type: "success",
          message: `Akun ${data.firstName ?? values.firstName} dibuat. Silakan masuk dengan username Anda.`,
        });
        window.setTimeout(
          () => navigate(`/login?username=${encodeURIComponent(values.username)}`),
          900
        );
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: isLogin
          ? error.status === 401 || error.status === 400
            ? "Username atau password salah."
            : error.message
          : "Registrasi ditolak server. Coba username atau email lain.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {!isLogin && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama depan"
            icon={UserRound}
            value={values.firstName}
            onChange={update("firstName")}
            error={errors.firstName}
            placeholder="Raka"
            autoComplete="given-name"
          />
          <Input
            label="Nama belakang"
            icon={UserRound}
            value={values.lastName}
            onChange={update("lastName")}
            error={errors.lastName}
            placeholder="Pratama"
            autoComplete="family-name"
          />
        </div>
      )}

      {!isLogin && (
        <Input
          label="Email"
          type="email"
          icon={Mail}
          value={values.email}
          onChange={update("email")}
          error={errors.email}
          placeholder="nama@email.com"
          autoComplete="email"
        />
      )}

      <Input
        label="Username"
        icon={UserRound}
        value={values.username}
        onChange={update("username")}
        error={errors.username}
        hint={isLogin ? "Coba demo: emilys / emilyspass" : "Dipakai untuk masuk, minimal 4 karakter."}
        placeholder={isLogin ? "emilys" : "raka123"}
        autoComplete="username"
      />


      <Input
        label="Password"
        type="password"
        icon={Lock}
        value={values.password}
        onChange={update("password")}
        error={errors.password}
        placeholder="••••••"
        autoComplete={isLogin ? "current-password" : "new-password"}
      />

      <StatusBanner status={status} />

      <Button type="submit" size="lg" loading={submitting} className="w-full">
        {isLogin ? "Masuk" : "Buat akun"}
      </Button>

      {isLogin && (
        <button
          type="button"
          onClick={() => setValues({ ...values, ...DEMO })}
          className="text-[0.82rem] font-semibold text-brand-600 hover:underline"
        >
          Isi otomatis akun demo
        </button>
      )}
    </form>
  );
}
