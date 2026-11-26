import { useState } from "react";
import { Lock, Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Input } from "./ui";

const DEMO = { username: "johnd", password: "m38rmF$" };

const emptyValues = {
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: "",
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
  const { login, register, loginAsDemo } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/users";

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

  const goToApp = () => {
    window.setTimeout(() => navigate(redirectTo, { replace: true }), 600);
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    setStatus({ type: null, message: "" });
    try {
      const demo = await loginAsDemo();
      setStatus({
        type: "success",
        message: `Masuk sebagai ${demo.firstName} ${demo.lastName}. Mengalihkan…`,
      });
      goToApp();
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message ?? "Gagal masuk sebagai akun demo.",
      });
    } finally {
      setSubmitting(false);
    }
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
          username: values.username.trim(),
          password: values.password,
        });
        setStatus({
          type: "success",
          message: `Masuk sebagai ${data.firstName} ${data.lastName}. Mengalihkan…`,
        });
        goToApp();
      } else {
        const account = await register(values);
        setValues(emptyValues);
        setStatus({
          type: "success",
          message:
            account.username === DEMO.username
              ? "Akun demo siap dipakai. Mengalihkan ke halaman masuk…"
              : `Akun ${account.firstName || account.username} dibuat. Silakan masuk.`,
        });
        window.setTimeout(() => navigate("/login"), 900);
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: isLogin
          ? error.status === 401 || error.status === 400
            ? "Username atau password salah."
            : error.message
          : "Registrasi gagal. Coba lagi sebentar.",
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
            placeholder="Muhammad"
            autoComplete="given-name"
          />
          <Input
            label="Nama belakang"
            icon={UserRound}
            value={values.lastName}
            onChange={update("lastName")}
            error={errors.lastName}
            placeholder="Rafli Hakim"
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
        hint={isLogin ? "Akun demo Fake Store: johnd" : "Dipakai untuk masuk, minimal 4 karakter."}
        placeholder={isLogin ? "johnd" : "username"}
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
        <div className="grid gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setValues({ ...values, ...DEMO });
              setStatus({ type: null, message: "" });
            }}
            className="w-full"
          >
            Isi otomatis akun demo
          </Button>
          <Button type="button" variant="ghost" onClick={handleDemoLogin} className="w-full">
            Masuk langsung sebagai agen demo (johnd)
          </Button>
        </div>
      )}
    </form>
  );
}
