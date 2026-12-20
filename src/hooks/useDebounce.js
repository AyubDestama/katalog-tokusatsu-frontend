import { useEffect, useState } from "react";

/**
 * Menunda pembaruan nilai agar proses berat (seperti filter pencarian)
 * tidak dijalankan pada setiap ketikan pengguna.
 */
export function useDebounce(value, delayMs = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
