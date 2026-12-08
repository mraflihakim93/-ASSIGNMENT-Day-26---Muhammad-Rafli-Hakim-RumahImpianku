import { useEffect, useState } from "react";
import { LogIn, LogOut, Menu, Search, X } from "lucide-react";
import Logo from "./Logo";
import AppLink from "./ui/AppLink";
import { useAuth, ROLES } from "../context/AuthContext.jsx";
import { useMediaQuery } from "../hooks";

export default function Navbar({ scrolled, activePath = "/" }) {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    if (isDesktop) setOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    setOpen(false);
  }, [activePath]);

  const links = [
    { to: "/", label: "Beranda", match: (path) => path === "/" },
    { to: "/products", label: "Katalog", match: (path) => path.startsWith("/products") && !path.startsWith("/products/manage") },
    { to: "/contact", label: "Kontak", match: (path) => path.startsWith("/contact") },
    ...(isAuthenticated
      ? [{ to: "/users", label: "Daftar penjual", match: (path) => path.startsWith("/users") }]
      : []),
    ...(isAuthenticated && user?.role === ROLES.SELLER
      ? [{ to: "/products/manage", label: "Kelola", match: (path) => path.startsWith("/products/manage") }]
      : []),
    ...(isAuthenticated
      ? [{ to: "/akun", label: "Halaman saya", match: (path) => path.startsWith("/akun") }]
      : []),
  ];

  return (
    <header
      className={`sticky top-0 z-50 flex h-[68px] items-center border-b transition-all lg:h-[76px] ${
        scrolled
          ? "border-line bg-white/90 shadow-[0_6px_24px_rgba(16,24,40,0.06)] backdrop-blur-xl"
          : "border-transparent bg-white/70 backdrop-blur-lg"
      }`}
    >
      <div className="shell flex items-center justify-between gap-6">
        <AppLink to="/" aria-label="RumahImpian" className="shrink-0">
          <Logo />
        </AppLink>

        <nav
          id="navLinks"
          aria-label="Navigasi utama"
          className={`${
            open ? "flex" : "hidden"
          } absolute inset-x-0 top-[68px] flex-col gap-0.5 border-b border-line bg-white px-5 pb-6 pt-4 shadow-card
            lg:static lg:mx-auto lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {links.map((link) => {
            const isActive = link.match(activePath);
            return (
              <AppLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg border-b border-line px-3 py-3 text-base font-medium lg:border-0 lg:py-2 lg:text-[0.9rem] ${
                  isActive
                    ? "bg-brand-50 text-brand-600"
                    : "text-ink-soft hover:bg-cloud hover:text-ink"
                }`}
              >
                {link.label}
              </AppLink>
            );
          })}

          <div className="mt-4 flex gap-2 lg:hidden">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={logout}
                className="btn-outline flex-1"
              >
                Keluar
              </button>
            ) : (
              <AppLink to="/login" className="btn-dark flex-1">
                Masuk
              </AppLink>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <AppLink
                to="/akun"
                className="hidden items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-[0.8rem] font-semibold text-ink-soft hover:border-brand-600 hover:text-brand-600 lg:inline-flex"
              >
                {user?.image ? (
                  <img
                    src={user.image}
                    alt=""
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-[0.7rem] font-bold text-brand-700">
                    {user?.firstName?.charAt(0) ?? "?"}
                  </span>
                )}
                {user?.firstName}
              </AppLink>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                title="Keluar"
                className="grid h-9 w-9 place-items-center rounded-full text-ink-soft transition hover:bg-cloud hover:text-rose-600"
              >
                <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </>
          ) : (
            <AppLink to="/login" className="btn-dark hidden items-center gap-1.5 !py-2.5 lg:inline-flex">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Masuk
            </AppLink>
          )}

          <button
            type="button"
            aria-label="Cari"
            className="hidden h-9 w-9 place-items-center rounded-full text-ink transition hover:bg-cloud lg:grid"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="navLinks"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="grid h-11 w-11 place-items-center rounded-[11px] border border-line bg-white text-ink transition hover:bg-cloud lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
