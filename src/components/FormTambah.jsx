import { useState } from "react";
import { buatDrafAi } from "../api/serialApi.js";
import {
  DAFTAR_GENRE,
  DAFTAR_STATUS,
  validasiFormSerial,
} from "../utils/serialUtils.js";

const formAwal = {
  judul: "",
  tahun: "",
  genre: "Kamen Rider",
  jumlahEpisode: "",
  status: "Tamat",
  sinopsis: "",
};

function bentukFormDariSerial(serial) {
  if (!serial) {
    return formAwal;
  }
  return {
    judul: serial.judul ?? "",
    tahun: String(serial.tahun ?? ""),
    genre: serial.genre ?? "Kamen Rider",
    jumlahEpisode: String(serial.jumlahEpisode ?? ""),
    status: serial.status ?? "Tamat",
    sinopsis: serial.sinopsis ?? "",
  };
}

function FormTambah({ onTambah, onUpdate, serialEdit = null, onBatalEdit, sudahLogin }) {
  const modeEdit = Boolean(serialEdit);
  const [form, setForm] = useState(() => bentukFormDariSerial(serialEdit));
  const [fieldErrors, setFieldErrors] = useState({});
  const [catatanAi, setCatatanAi] = useState("");
  const [memuatAi, setMemuatAi] = useState(false);
  const [errorAi, setErrorAi] = useState("");
  const [infoDraftAi, setInfoDraftAi] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const salinan = { ...prev };
        delete salinan[name];
        return salinan;
      });
    }
  };

  const handleBuatDrafAi = async () => {
    setErrorAi("");

    if (!sudahLogin) {
      setErrorAi("Silakan login sebagai admin untuk membuat draf dengan AI.");
      return;
    }

    if (catatanAi.trim().length < 10) {
      setErrorAi("Tulis catatan minimal 10 karakter agar AI dapat mengekstrak data.");
      return;
    }

    setMemuatAi(true);
    try {
      const hasil = await buatDrafAi(catatanAi.trim());
      const draft = hasil?.draft;

      if (!draft) {
        throw new Error("Respon AI tidak mengandung data draf yang valid.");
      }

      // Human-in-the-loop: isi form SEBAGAI DRAF, tidak langsung disimpan ke database!
      setForm({
        judul: draft.judul ?? "",
        tahun: String(draft.tahun ?? ""),
        genre: draft.genre ?? "Kamen Rider",
        jumlahEpisode: String(draft.jumlahEpisode ?? ""),
        status: draft.status ?? "Tamat",
        sinopsis: draft.sinopsis ?? "",
      });
      setFieldErrors({});
      setInfoDraftAi({
        sumberNormalisasi: hasil.sumberNormalisasi ?? "ai",
        peringatan: Array.isArray(hasil.peringatan) ? hasil.peringatan : [],
      });
    } catch (err) {
      setErrorAi(err.message);
    } finally {
      setMemuatAi(false);
    }
  };

  const handleBatalDraft = () => {
    setForm(modeEdit ? bentukFormDariSerial(serialEdit) : formAwal);
    setFieldErrors({});
    setInfoDraftAi(null);
    setErrorAi("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasilValidasi = validasiFormSerial(form);
    if (!hasilValidasi.valid) {
      setFieldErrors(hasilValidasi.errors);
      return;
    }

    setMenyimpan(true);
    try {
      const berhasil = modeEdit
        ? await onUpdate(serialEdit.id, hasilValidasi.dataBersih)
        : await onTambah(hasilValidasi.dataBersih);

      if (berhasil !== false) {
        setForm(formAwal);
        setFieldErrors({});
        setInfoDraftAi(null);
        setCatatanAi("");
      }
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <section
      className="panel-form"
      aria-label={modeEdit ? "Edit serial" : "Tambah serial baru"}
    >
      {!modeEdit && (
        <div className="kotak-ai">
          <div className="kotak-ai-header">
            <h2>Bantuan Draf AI (Human-in-the-Loop)</h2>
            <span className={sudahLogin ? "status-pill pill-ok" : "status-pill"}>
              {sudahLogin ? "Siap digunakan (Admin)" : "Khusus Admin"}
            </span>
          </div>
          <p className="ai-petunjuk">
            Tulis catatan bebas (contoh: &quot;Kamen Rider Kuuga rilis 2000 ada 49
            episode sudah tamat melawan suku Grongi&quot;). Hasil AI hanya mengisi
            form sebagai <strong>draf</strong> — data baru tersimpan setelah Anda
            menekan tombol konfirmasi simpan.
          </p>
          <div className="ai-baris">
            <textarea
              rows={2}
              placeholder="Tulis catatan singkat serial Tokusatsu..."
              aria-label="Catatan bebas untuk draf AI"
              value={catatanAi}
              onChange={(e) => setCatatanAi(e.target.value)}
              maxLength={1000}
            />
            <button
              type="button"
              className="btn-ai"
              onClick={handleBuatDrafAi}
              disabled={memuatAi || !sudahLogin}
            >
              {memuatAi ? "Menyusun Draf..." : "Buat Draf dengan AI"}
            </button>
          </div>
          {errorAi && <p className="pesan-error">{errorAi}</p>}
        </div>
      )}

      {infoDraftAi && (
        <div
          className={
            infoDraftAi.sumberNormalisasi === "fallback"
              ? "banner-draft banner-warning"
              : "banner-draft"
          }
          role="status"
        >
          <div>
            <strong>
              {infoDraftAi.sumberNormalisasi === "fallback"
                ? "Draf Fallback (Validasi Keamanan Aktif)"
                : "Draf dari AI — Periksa Kembali Sebelum Menyimpan"}
            </strong>
            <p>
              Data di bawah belum disimpan ke database. Pastikan seluruh field
              sudah benar, lalu tekan &quot;Konfirmasi &amp; Simpan Serial&quot;.
            </p>
            {infoDraftAi.peringatan.length > 0 && (
              <ul className="daftar-peringatan">
                {infoDraftAi.peringatan.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            className="btn-sekunder"
            onClick={handleBatalDraft}
          >
            Batal Draf
          </button>
        </div>
      )}

      <form className="form-tambah" onSubmit={handleSubmit} noValidate>
        <div className="form-header-baris">
          <h2>{modeEdit ? `Edit Serial: ${serialEdit.judul}` : "Tambah Serial"}</h2>
          {modeEdit && onBatalEdit && (
            <button
              type="button"
              className="btn-sekunder btn-kecil"
              onClick={onBatalEdit}
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="field-grup">
          <input
            type="text"
            name="judul"
            placeholder="Judul serial"
            aria-label="Judul serial"
            value={form.judul}
            onChange={handleChange}
          />
          {fieldErrors.judul && (
            <span className="error-field">{fieldErrors.judul}</span>
          )}
        </div>

        <div className="field-grup">
          <input
            type="number"
            name="tahun"
            placeholder="Tahun rilis (1950–2100)"
            aria-label="Tahun rilis"
            value={form.tahun}
            onChange={handleChange}
          />
          {fieldErrors.tahun && (
            <span className="error-field">{fieldErrors.tahun}</span>
          )}
        </div>

        <div className="field-grup">
          <select
            name="genre"
            aria-label="Genre serial"
            value={form.genre}
            onChange={handleChange}
          >
            {DAFTAR_GENRE.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {fieldErrors.genre && (
            <span className="error-field">{fieldErrors.genre}</span>
          )}
        </div>

        <div className="field-grup">
          <input
            type="number"
            name="jumlahEpisode"
            placeholder="Jumlah episode"
            aria-label="Jumlah episode"
            value={form.jumlahEpisode}
            onChange={handleChange}
          />
          {fieldErrors.jumlahEpisode && (
            <span className="error-field">{fieldErrors.jumlahEpisode}</span>
          )}
        </div>

        <div className="field-grup">
          <select
            name="status"
            aria-label="Status tayang"
            value={form.status}
            onChange={handleChange}
          >
            {DAFTAR_STATUS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {fieldErrors.status && (
            <span className="error-field">{fieldErrors.status}</span>
          )}
        </div>

        <div className="field-grup field-lebar">
          <input
            type="text"
            name="sinopsis"
            placeholder="Sinopsis singkat"
            aria-label="Sinopsis singkat"
            value={form.sinopsis}
            onChange={handleChange}
          />
          {fieldErrors.sinopsis && (
            <span className="error-field">{fieldErrors.sinopsis}</span>
          )}
        </div>

        <button type="submit" disabled={menyimpan}>
          {menyimpan
            ? "Menyimpan..."
            : modeEdit
              ? "Simpan Perubahan"
              : infoDraftAi
                ? "Konfirmasi & Simpan Serial"
                : "Tambah Serial"}
        </button>
      </form>
    </section>
  );
}

export default FormTambah;
