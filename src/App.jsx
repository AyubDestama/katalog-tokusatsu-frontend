import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import Header from "./components/Header";
import Ringkasan from "./components/Ringkasan";
import FilterBar from "./components/FilterBar";
import DaftarSerial from "./components/DaftarSerial";
import LoginUserPage from "./pages/LoginUserPage";
import LoginAdminPage from "./pages/LoginAdminPage";
import TontonPage from "./pages/TontonPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import {
  ambilSemuaSerial,
  ambilToken,
  ambilUserTersimpan,
  hapusSesi,
  hapusSerial,
  simpanSesi,
  tambahSerial,
  ubahSerial,
} from "./api/serialApi.js";
import { useDebounce } from "./hooks/useDebounce.js";
import { useRouter } from "./hooks/useRouter.js";
import {
  filterSerial,
  hitungEpisodePerSerial,
  hitungRingkasan,
} from "./utils/serialUtils.js";

function App() {
  const { pathname, query, navigate } = useRouter();
  const [daftarSerial, setDaftarSerial] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [user, setUser] = useState(() =>
    ambilToken() ? ambilUserTersimpan() : null,
  );

  const [kataKunci, setKataKunci] = useState("");
  const [filterGenre, setFilterGenre] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // Optimisasi BAB 12: Debounce input pencarian agar filtering tidak dijalankan tiap ketikan
  const kataKunciTertunda = useDebounce(kataKunci, 250);

  useEffect(() => {
    ambilSemuaSerial()
      .then(setDaftarSerial)
      .catch((err) => setPesanError(err.message))
      .finally(() => setMemuat(false));
  }, []);

  const handleAuthSuccess = useCallback((accessToken, dataUser) => {
    simpanSesi(accessToken, dataUser);
    setUser(dataUser);
    setPesanError("");
  }, []);

  const handleLogout = useCallback(() => {
    const keluarDariAdmin = pathname.startsWith("/admin");
    hapusSesi();
    setUser(null);
    setPesanError("");
    if (keluarDariAdmin || pathname.startsWith("/tonton/")) {
      navigate("/");
    }
  }, [pathname, navigate]);

  const handleSesiKedaluwarsa = useCallback(() => {
    hapusSesi();
    setUser(null);
  }, []);

  const handleTambah = useCallback(
    async (serialBaru) => {
      try {
        setPesanError("");
        const tersimpan = await tambahSerial(serialBaru);
        setDaftarSerial((lama) => [...lama, tersimpan]);
        return true;
      } catch (err) {
        if (err.status === 401) {
          handleSesiKedaluwarsa();
          navigate("/admin/login");
        }
        setPesanError(err.message);
        return false;
      }
    },
    [handleSesiKedaluwarsa, navigate],
  );

  const handleUpdate = useCallback(
    async (id, dataUpdate) => {
      try {
        setPesanError("");
        const terbaru = await ubahSerial(id, dataUpdate);
        setDaftarSerial((lama) =>
          lama.map((item) => (item.id === id ? terbaru : item)),
        );
        return true;
      } catch (err) {
        if (err.status === 401) {
          handleSesiKedaluwarsa();
          navigate("/admin/login");
        }
        setPesanError(err.message);
        return false;
      }
    },
    [handleSesiKedaluwarsa, navigate],
  );

  const handleHapus = useCallback(
    async (id) => {
      try {
        setPesanError("");
        await hapusSerial(id);
        setDaftarSerial((lama) => lama.filter((item) => item.id !== id));
        return true;
      } catch (err) {
        if (err.status === 401) {
          handleSesiKedaluwarsa();
          navigate("/admin/login");
        }
        setPesanError(err.message);
        return false;
      }
    },
    [handleSesiKedaluwarsa, navigate],
  );

  const handleTonton = useCallback(
    (id) => {
      const target = `/tonton/${id}`;
      if (!user) {
        navigate(`/login?next=${encodeURIComponent(target)}`);
        return;
      }
      navigate(target);
    },
    [user, navigate],
  );

  const handleResetFilter = useCallback(() => {
    setKataKunci("");
    setFilterGenre("Semua");
    setFilterStatus("Semua");
  }, []);

  // Optimisasi BAB 12: Memoisasi kalkulasi ringkasan, episode per serial, dan hasil filter
  const ringkasan = useMemo(
    () => hitungRingkasan(daftarSerial),
    [daftarSerial],
  );

  const episodePerSerial = useMemo(
    () => hitungEpisodePerSerial(daftarSerial),
    [daftarSerial],
  );

  const daftarTerfilter = useMemo(
    () =>
      filterSerial(daftarSerial, {
        kataKunci: kataKunciTertunda,
        genre: filterGenre,
        status: filterStatus,
      }),
    [daftarSerial, kataKunciTertunda, filterGenre, filterStatus],
  );

  const kunciFilter = `${kataKunciTertunda}|${filterGenre}|${filterStatus}`;

  const matchTonton = pathname.match(/^\/tonton\/(\d+)$/);

  let konten;
  if (pathname === "/login" || pathname === "/register") {
    konten = (
      <LoginUserPage
        user={user}
        query={
          pathname === "/register"
            ? new URLSearchParams({ mode: "register" })
            : query
        }
        onAuthSuccess={handleAuthSuccess}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
    );
  } else if (pathname === "/admin/login") {
    konten = (
      <LoginAdminPage
        user={user}
        onAuthSuccess={handleAuthSuccess}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
    );
  } else if (pathname === "/admin") {
    konten = (
      <AdminDashboardPage
        user={user}
        daftarSerial={daftarSerial}
        ringkasan={ringkasan}
        episodePerSerial={episodePerSerial}
        memuat={memuat}
        pesanError={pesanError}
        onTambah={handleTambah}
        onUpdate={handleUpdate}
        onHapus={handleHapus}
        onNavigate={navigate}
      />
    );
  } else if (matchTonton) {
    konten = (
      <TontonPage
        key={matchTonton[1]}
        serialId={Number(matchTonton[1])}
        user={user}
        onNavigate={navigate}
        onSesiKedaluwarsa={handleSesiKedaluwarsa}
      />
    );
  } else {
    konten = (
      <>
        <Header
          judul="Katalog Tokusatsu"
          subjudul="Cari serial Kamen Rider, Super Sentai, dan Ultraman — masuk untuk mulai menonton"
        />
        <Ringkasan
          total={ringkasan.total}
          totalTamat={ringkasan.totalTamat}
          totalTayang={ringkasan.totalTayang}
          episodePerSerial={episodePerSerial}
        />
        {pesanError && (
          <p className="pesan-error" role="alert">
            {pesanError}
          </p>
        )}
        <FilterBar
          kataKunci={kataKunci}
          onKataKunciChange={setKataKunci}
          genre={filterGenre}
          onGenreChange={setFilterGenre}
          status={filterStatus}
          onStatusChange={setFilterStatus}
          onReset={handleResetFilter}
        />
        {memuat ? (
          <p className="kosong">Memuat data serial...</p>
        ) : (
          <DaftarSerial
            key={kunciFilter}
            daftar={daftarTerfilter}
            kataKunciAktif={kataKunciTertunda.trim()}
            onTonton={handleTonton}
          />
        )}
      </>
    );
  }

  return (
    <main className="container">
      <Navbar
        pathname={pathname}
        user={user}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
      {konten}
    </main>
  );
}

export default App;
