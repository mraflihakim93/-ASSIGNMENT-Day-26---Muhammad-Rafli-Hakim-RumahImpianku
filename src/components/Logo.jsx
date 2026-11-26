export default function Logo({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-display text-[1.22rem] font-extrabold tracking-[-0.03em] ${className}`}
    >
      <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[21px] w-[21px]"
          aria-hidden="true"
        >
          <path d="M3 10.5 12 3.2l9 7.3" />
          <path d="M5.3 9.3V20.8h13.4V9.3" />
          <path d="M9.6 20.8v-5.6h4.8v5.6" />
        </svg>
      </span>
      <span>

        
        Rumah<span className="text-brand-600">Impian</span>
      </span>
    </span>
  );
}
