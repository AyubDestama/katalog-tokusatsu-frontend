import { useCallback, useEffect, useMemo, useState } from "react";

function bacaLokasi() {
  return {
    pathname: window.location.pathname || "/",
    search: window.location.search || "",
  };
}

export function tujuanAman(raw, fallback = "/") {
  if (typeof raw !== "string") {
    return fallback;
  }
  const nilai = raw.trim();
  if (!nilai.startsWith("/") || nilai.startsWith("//")) {
    return fallback;
  }
  return nilai;
}

export function useRouter() {
  const [lokasi, setLokasi] = useState(bacaLokasi);

  useEffect(() => {
    const handlePop = () => setLokasi(bacaLokasi());
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const target = tujuanAman(to, "/");
    if (replace) {
      window.history.replaceState({}, "", target);
    } else {
      window.history.pushState({}, "", target);
    }
    setLokasi(bacaLokasi());
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const query = useMemo(
    () => new URLSearchParams(lokasi.search),
    [lokasi.search],
  );

  return {
    pathname: lokasi.pathname,
    search: lokasi.search,
    query,
    navigate,
  };
}

