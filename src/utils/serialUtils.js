export const DAFTAR_GENRE = ["Kamen Rider", "Super Sentai", "Ultraman"];
export const DAFTAR_STATUS = ["Tamat", "Tayang"];

/**
 * Menyaring daftar serial Tokusatsu berdasarkan kata kunci, genre, dan status.
 *
 * Kontrak:
 * - SEHARUSNYA: mengembalikan array baru berisi serial yang cocok dengan
 *   seluruh kriteria (pencarian judul/sinopsis tidak peka huruf besar/kecil dan
 *   mengabaikan spasi di awal/akhir). Jika filter kosong/"Semua", semua item lolos.
 * - TIDAK SEHARUSNYA: mengubah (mutate) array input atau melempar error jika
 *   input bukan array, null/undefined, atau field item tidak lengkap.
 */
export function filterSerial(daftar, opsi = {}) {
  if (!Array.isArray(daftar)) {
    return [];
  }

  const kataKunci =
    typeof opsi?.kataKunci === "string"
      ? opsi.kataKunci.trim().toLowerCase()
      : "";
  const genre =
    typeof opsi?.genre === "string" ? opsi.genre.trim() : "Semua";
  const status =
    typeof opsi?.status === "string" ? opsi.status.trim() : "Semua";

  return daftar.filter((serial) => {
    if (!serial || typeof serial !== "object") {
      return false;
    }

    const cocokGenre =
      !genre || genre === "Semua" || serial.genre === genre;
    const cocokStatus =
      !status || status === "Semua" || serial.status === status;

    if (!cocokGenre || !cocokStatus) {
      return false;
    }

    if (!kataKunci) {
      return true;
    }

    const judul =
      typeof serial.judul === "string" ? serial.judul.toLowerCase() : "";
    const sinopsis =
      typeof serial.sinopsis === "string" ? serial.sinopsis.toLowerCase() : "";

    return judul.includes(kataKunci) || sinopsis.includes(kataKunci);
  });
}

/**
 * Menghitung statistik ringkasan katalog serial.
 *
 * Kontrak:
 * - SEHARUSNYA: mengembalikan objek { total, totalTamat, totalTayang, totalEpisode }
 *   berdasarkan daftar serial yang valid (jumlahEpisode negatif/bukan angka dihitung 0).
 * - TIDAK SEHARUSNYA: mengubah (mutate) array input, menghasilkan NaN, atau
 *   melempar error ketika menerima array kosong / input tidak valid.
 */
export function hitungRingkasan(daftar) {
  if (!Array.isArray(daftar)) {
    return { total: 0, totalTamat: 0, totalTayang: 0, totalEpisode: 0 };
  }

  let total = 0;
  let totalTamat = 0;
  let totalTayang = 0;
  let totalEpisode = 0;

  for (const serial of daftar) {
    if (!serial || typeof serial !== "object") {
      continue;
    }

    total += 1;

    if (serial.status === "Tamat") {
      totalTamat += 1;
    } else if (serial.status === "Tayang") {
      totalTayang += 1;
    }

    const ep = Number(serial.jumlahEpisode);
    if (Number.isFinite(ep) && ep > 0) {
      totalEpisode += Math.floor(ep);
    }
  }

  return { total, totalTamat, totalTayang, totalEpisode };
}

/**
 * Memisahkan jumlah episode per serial untuk ditampilkan sebagai rincian katalog.
 *
 * Kontrak:
 * - SEHARUSNYA: mengembalikan array baru berisi { id, judul, genre, status, jumlahEpisode }
 *   untuk setiap item valid (jumlahEpisode negatif/bukan angka dinormalisasi ke 0).
 * - TIDAK SEHARUSNYA: mengubah (mutate) array input atau melempar error jika input invalid.
 */
export function hitungEpisodePerSerial(daftar) {
  if (!Array.isArray(daftar)) {
    return [];
  }

  return daftar
    .filter((serial) => serial && typeof serial === "object")
    .map((serial, index) => {
      const ep = Number(serial.jumlahEpisode);
      return {
        id: serial.id ?? `serial-${index}`,
        judul:
          typeof serial.judul === "string" && serial.judul.trim()
            ? serial.judul.trim()
            : "Tanpa Judul",
        genre: typeof serial.genre === "string" ? serial.genre : "-",
        status: typeof serial.status === "string" ? serial.status : "-",
        jumlahEpisode: Number.isFinite(ep) && ep > 0 ? Math.floor(ep) : 0,
      };
    });
}

/**
 * Memvalidasi input form tambah serial agar sesuai kontrak API backend.
 *
 * Kontrak:
 * - SEHARUSNYA: mengembalikan { valid: true, errors: {}, dataBersih } saat semua
 *   field valid (judul non-kosong <= 150 karakter, tahun integer 1950–2100,
 *   genre valid, jumlahEpisode integer >= 1, status Tamat/Tayang,
 *   sinopsis <= 2000 karakter) dengan whitespace yang sudah di-trim.
 * - TIDAK SEHARUSNYA: mengembalikan dataBersih bila ada field yang tidak valid,
 *   menerima string kosong/spasi saja, atau melempar error pada input null/undefined.
 */
export function validasiFormSerial(form) {
  const input = form && typeof form === "object" ? form : {};
  const errors = {};

  const judul = typeof input.judul === "string" ? input.judul.trim() : "";
  if (!judul) {
    errors.judul = "Judul serial wajib diisi.";
  } else if (judul.length > 150) {
    errors.judul = "Judul serial maksimal 150 karakter.";
  }

  const tahunRaw = input.tahun;
  const tahun =
    tahunRaw === "" || tahunRaw === null || tahunRaw === undefined
      ? NaN
      : Number(tahunRaw);
  if (!Number.isInteger(tahun) || tahun < 1950 || tahun > 2100) {
    errors.tahun = "Tahun rilis harus bilangan bulat antara 1950 dan 2100.";
  }

  const genre = typeof input.genre === "string" ? input.genre.trim() : "";
  if (!DAFTAR_GENRE.includes(genre)) {
    errors.genre = "Genre tidak valid. Pilih Kamen Rider, Super Sentai, atau Ultraman.";
  }

  const episodeRaw = input.jumlahEpisode;
  const jumlahEpisode =
    episodeRaw === "" || episodeRaw === null || episodeRaw === undefined
      ? NaN
      : Number(episodeRaw);
  if (!Number.isInteger(jumlahEpisode) || jumlahEpisode < 1) {
    errors.jumlahEpisode = "Jumlah episode harus bilangan bulat minimal 1.";
  }

  const status = typeof input.status === "string" ? input.status.trim() : "";
  if (!DAFTAR_STATUS.includes(status)) {
    errors.status = "Status harus Tamat atau Tayang.";
  }

  const sinopsis =
    typeof input.sinopsis === "string" ? input.sinopsis.trim() : "";
  if (sinopsis.length > 2000) {
    errors.sinopsis = "Sinopsis maksimal 2000 karakter.";
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    dataBersih: valid
      ? {
          judul,
          tahun,
          genre,
          jumlahEpisode,
          status,
          sinopsis,
        }
      : null,
  };
}
