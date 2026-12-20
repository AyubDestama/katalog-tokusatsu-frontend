import { memo } from "react";

const KartuSerial = memo(function KartuSerial({
  id,
  judul,
  tahun,
  genre,
  jumlahEpisode,
  status,
  sinopsis,
  onTonton,
}) {
  return (
    <article className="kartu">
      <div className="kartu-atas">
        <span className="badge">{genre}</span>
        <span
          className={
            status === "Tayang" ? "badge-status badge-tayang" : "badge-status"
          }
        >
          {status}
        </span>
      </div>
      <h3>{judul}</h3>
      <p className="meta">
        {tahun} • {jumlahEpisode} episode
      </p>
      <p className="sinopsis">{sinopsis || "Belum ada sinopsis."}</p>
      {onTonton && (
        <div className="kartu-aksi">
          <button
            type="button"
            className="btn-tonton"
            onClick={() => onTonton(id)}
          >
            ▶ Tonton Serial
          </button>
        </div>
      )}
    </article>
  );
});

export default KartuSerial;
