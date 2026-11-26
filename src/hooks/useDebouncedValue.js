import { useEffect, useState } from "react";

/**
 * Menunda perubahan nilai. Dipakai agar pencarian tidak memanggil API
 * di setiap ketikan.
 */
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
