export function formatRupiah(value, rate = 15800) {
  const amount = Math.round(Number(value || 0) * rate);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function initials(firstName = "", lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";
}

export function pageCount(total = 0, perPage = 8) {
  return Math.max(1, Math.ceil(total / perPage));
}

export function truncate(text = "", length = 90) {
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export function debounce(fn, delay = 400) {
  let timer;
  const wrapped = (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), delay);
  };
  wrapped.cancel = () => window.clearTimeout(timer);
  return wrapped;
}
