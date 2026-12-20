import { useEffect, useState } from "react";
import { ambilDetailTonton } from "../api/serialApi.js";

function TontonPage({ serialId, user, onNavigate, onSesiKedaluwarsa }) {
  const [detail, setDetail] = useState(null);
  const [episodeAktif, setEpisodeAktif] = useState(1);
  const [memuat, setMemuat] = useState(Boolean(user));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      onNavigate(`/login?next=${encodeURIComponent(`/tonton/${serialId}`)}`, {
        replace: true,
      });
      return;
    }

    let batal = false;

    ambilDetailTonton(serialId)
      .then((data) => {
        if (batal) return;
        setDetail(data);
        setEpisodeAktif(1);
      })
      .catch((err) => {
        if (batal) return;
        if (err.status === 401) {
          onSesiKedaluwarsa();
          onNavigate(`/login?next=${encodeURIComponent(`/tonton/${serialId}`)}`, {
            replace: true,
          });
          return;
        }
        setError(err.message);
      })
      .finally(() => {
        if (!batal) setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [serialId, user, onNavigate, onSesiKedaluwarsa]);

  if (!user) {
    return null;
  }

  if (memuat) {
    return <p className="kosong">Menyiapkan pemutar episode...</p>;
  }

  if (error || !detail) {
    return (
      <section className="halaman-tonton">
        <p className="pesan-error" role="alert">
          {error || "Serial tidak ditemukan."}
        </p>
        <button
          type="button"
          className="btn-sekunder"
          onClick={() => onNavigate("/")}
        >
          ← Kembali ke Katalog
        </button>
      </section>
    );
  }

  const daftarEpisode = Array.isArray(detail.episode)
    ? detail.episode
    : Array.from({ length: Math.max(1, detail.jumlahEpisode) }, (_, idx) => ({
        nomor: idx + 1,
        judul: `Episode ${idx + 1}`,
      }));

  const totalEp = daftarEpisode.length;

  return (
    <section className="halaman-tonton" aria-label={`Menonton ${detail.judul}`}>
      <div className="tonton-nav">
        <button
          type="button"
          className="btn-sekunder btn-kecil"
          onClick={() => onNavigate("/")}
        >
          ← Kembali ke Katalog
        </button>
        <span className="status-pill pill-ok">
          Menonton sebagai {user.nama}
        </span>
      </div>

      <div className="player-card">
        <div className="player-layar">
          <div className="player-overlay">
            <span className="badge">{detail.genre}</span>
            <h2>
              {detail.judul} — Episode {episodeAktif}
            </h2>
            <p className="player-info">
              Pemutar simulasi siap digunakan. Sumber video streaming dapat
              dihubungkan ke URL CDN/embed pada tahap berikutnya.
            </p>
            <div className="player-kontrol">
              <button
                type="button"
                className="btn-sekunder"
                disabled={episodeAktif <= 1}
                onClick={() => setEpisodeAktif((prev) => Math.max(1, prev - 1))}
              >
                ← Episode Sebelumnya
              </button>
              <button
                type="button"
                disabled={episodeAktif >= totalEp}
                onClick={() =>
                  setEpisodeAktif((prev) => Math.min(totalEp, prev + 1))
                }
              >
                Episode Berikutnya →
              </button>
            </div>
          </div>
        </div>

        <div className="tonton-detail">
          <div className="kartu-atas">
            <div>
              <h1>{detail.judul}</h1>
              <p className="meta">
                {detail.tahun} • {detail.genre} • {detail.jumlahEpisode} episode •{" "}
                {detail.status}
              </p>
            </div>
            <span
              className={
                detail.status === "Tayang"
                  ? "badge-status badge-tayang"
                  : "badge-status"
              }
            >
              {detail.status}
            </span>
          </div>
          <p className="sinopsis">
            {detail.sinopsis || "Belum ada sinopsis untuk serial ini."}
          </p>
        </div>
      </div>

      <section className="panel-episode" aria-label="Pilih episode">
        <div className="episode-per-serial-header">
          <h2>Daftar Episode ({totalEp})</h2>
          <span>Sedang dipilih: Episode {episodeAktif}</span>
        </div>
        <div className="grid-episode">
          {daftarEpisode.map((ep) => (
            <button
              key={ep.nomor}
              type="button"
              className={
                ep.nomor === episodeAktif
                  ? "btn-episode btn-episode-aktif"
                  : "btn-episode"
              }
              onClick={() => setEpisodeAktif(ep.nomor)}
            >
              Ep {ep.nomor}
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}

export default TontonPage;
