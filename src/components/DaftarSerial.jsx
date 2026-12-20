import { useMemo, useState } from "react";
import KartuSerial from "./KartuSerial";

const JUMLAH_PER_HALAMAN = 6;

function DaftarSerial({ daftar, kataKunciAktif = "", onTonton }) {
  const [batasTampil, setBatasTampil] = useState(JUMLAH_PER_HALAMAN);

  const daftarTampil = useMemo(
    () => daftar.slice(0, batasTampil),
    [daftar, batasTampil],
  );

  const sisaData = Math.max(0, daftar.length - daftarTampil.length);

  if (daftar.length === 0) {
    return (
      <p className="kosong">
        {kataKunciAktif
          ? `Tidak ada serial yang cocok dengan filter "${kataKunciAktif}".`
          : "Belum ada data Serial."}
      </p>
    );
  }

  return (
    <section aria-label="Daftar serial Tokusatsu">
      <p className="info-halaman">
        Menampilkan {daftarTampil.length} dari {daftar.length} serial
      </p>
      <div className="daftar">
        {daftarTampil.map((serial) => (
          <KartuSerial
            key={serial.id}
            id={serial.id}
            judul={serial.judul}
            tahun={serial.tahun}
            genre={serial.genre}
            jumlahEpisode={serial.jumlahEpisode}
            status={serial.status}
            sinopsis={serial.sinopsis}
            onTonton={onTonton}
          />
        ))}
      </div>
      {sisaData > 0 && (
        <div className="aksi-pagination">
          <button
            type="button"
            className="btn-sekunder"
            onClick={() => setBatasTampil((prev) => prev + JUMLAH_PER_HALAMAN)}
          >
            Muat Lebih Banyak ({sisaData} tersisa)
          </button>
        </div>
      )}
    </section>
  );
}

export default DaftarSerial;
