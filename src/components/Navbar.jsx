import { useEffect, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import Logo from "./Logo";
import { navLinks } from "../data/content";
import { useActiveSection, useMediaQuery } from "../hooks";

export default function Navbar({ scrolled }) {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const active = useActiveSection();

  useEffect(() => {
    if (isDesktop) setOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 flex h-[68px] items-center border-b transition-all lg:h-[76px] ${
        scrolled
          ? "border-line bg-white/85 shadow-[0_6px_24px_rgba(16,24,40,0.06)] backdrop-blur-xl"
          : "border-transparent bg-white/60 backdrop-blur-lg"
      }`}
    >
      <div className="shell flex items-center justify-between gap-6">
        <a href="#home" aria-label="RumahImpian" className="shrink-0">
          <Logo />
        </a>

        <nav
          id="navLinks"
          aria-label="Navigasi utama"
          className={`${
            open ? "flex" : "hidden"
          } absolute inset-x-0 top-[68px] flex-col gap-0.5 border-b border-line bg-white px-5 pb-6 pt-4 shadow-card
            lg:static lg:mx-auto lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {navLinks.map((link) => {
            const isActive = active === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg border-b border-line px-3 py-3 text-base font-medium transition-colors lg:border-0 lg:py-2 lg:text-[0.9rem] ${
                  isActive
                    ? "bg-brand-50 text-brand-600"
                    : "text-ink-soft hover:bg-cloud hover:text-ink"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Cari"
            className="hidden h-9 w-9 place-items-center rounded-full text-ink transition hover:bg-cloud lg:grid"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <a href="#" className="link-quiet hidden px-3 py-2.5 lg:inline-flex">
            Masuk
          </a>
          <a href="#" className="btn-dark hidden !py-2.5 lg:inline-flex">
            Daftar
          </a>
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
