import { useState } from "react";
import { Lock, Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Input } from "./ui";

const emptyValues = {
  name: "",
  email: "",
  password: "",
  role: "Pembeli",
};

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

  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/";

  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: null, message: "" });
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!isLogin && values.name.trim().length < 2) {
      next.name = "Nama minimal 2 huruf.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Format email belum benar.";
    }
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
        const account = await login({
          email: values.email.trim(),
          password: values.password,
        });
        setStatus({
          type: "success",
          message: `Masuk sebagai ${account.firstName || account.email}. Mengalihkan…`,
        });
        window.setTimeout(() => navigate(redirectTo, { replace: true }), 600);
      } else {
        const account = await register({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role,
        });
        setValues(emptyValues);
        setStatus({
          type: "success",
          message: `Akun ${account.name} dibuat. Silakan masuk.`,
        });
        window.setTimeout(() => navigate("/login"), 900);
      }
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.message ??
          (isLogin ? "Gagal masuk." : "Registrasi gagal. Coba lagi sebentar."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {!isLogin && (
        <Input
          label="Nama lengkap"
          icon={UserRound}
          value={values.name}
          onChange={update("name")}
          error={errors.name}
          placeholder="Muhammad Rafli Hakim"
          autoComplete="name"
        />
      )}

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

      {!isLogin && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[0.82rem] font-semibold text-ink">Daftar sebagai</span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: "Pembeli", desc: "Mencari properti" },
              { value: "Penjual", desc: "Memasang properti" },
            ].map((option) => {
              const active = values.role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setValues((prev) => ({ ...prev, role: option.value }))}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                    active
                      ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/15"
                      : "border-line bg-white hover:border-brand-400"
                  }`}
                >
                  <span className="block text-[0.9rem] font-semibold text-ink">
                    {option.value}
                  </span>
                  <span className="block text-[0.76rem] text-ink-muted">{option.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <StatusBanner status={status} />

      <Button type="submit" size="lg" loading={submitting} className="w-full">
        {isLogin ? "Masuk" : "Buat akun"}
      </Button>
    </form>
  );
}
