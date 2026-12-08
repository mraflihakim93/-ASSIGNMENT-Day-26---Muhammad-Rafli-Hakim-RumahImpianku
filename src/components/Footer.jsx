import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import Logo from "./Logo";
import AppLink from "./ui/AppLink";
import { footerColumns } from "../data/content";

const accountLinks = [
  { to: "/akun", label: "Halaman saya" },
  { to: "/login", label: "Masuk" },
  { to: "/register", label: "Daftar" },
];

const socials = [
  { label: "Instagram", Icon: Instagram },
  { label: "Facebook", Icon: Facebook },
  { label: "Twitter", Icon: Twitter },
  { label: "YouTube", Icon: Youtube },
];

export default function Footer() {
  return (
    <footer className="bg-[#0b1524] pt-16 text-white/70 [&_span]:!text-white">
      <div className="shell grid gap-10 pb-12 lg:grid-cols-[1.5fr_2.2fr] lg:gap-14">
        <div>
          <a href="#home" aria-label="RumahImpian" className="inline-flex text-white">
            <Logo />
          </a>

          <p className="mb-5 mt-4 max-w-[34ch] text-[0.9rem] leading-relaxed">
            Kami cek setiap listing ke lokasinya sebelum tayang. Kalau ada yang
            tidak sesuai, laporkan saja — biasanya kami turunkan di hari yang sama.
          </p>

          <div className="flex gap-2.5">
            {socials.map(({ label, Icon }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-[10px] bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-brand-600"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h4 className="mb-4 font-display text-[0.85rem] font-bold text-white">
                {column.title}
              </h4>
              <ul className="space-y-2.5">
                {column.items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-[0.85rem] text-white/60 transition-colors hover:text-white"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="shell flex flex-col justify-between gap-3 border-t border-white/10 py-5 text-[0.78rem] text-white/45 sm:flex-row">
        <p>© 2026 RumahImpian. Seluruh hak cipta dilindungi.</p>
        <nav aria-label="Akun" className="flex flex-wrap gap-x-4 gap-y-1">
          {accountLinks.map((link) => (
            <AppLink
              key={link.to}
              to={link.to}
              className="text-white/45 hover:text-white"
            >
              {link.label}
            </AppLink>
          ))}
        </nav>
      </div>
    </footer>
  );
}
