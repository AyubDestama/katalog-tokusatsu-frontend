const API_URL = import.meta.env.VITE_API_URL;

async function kirim(path, options) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(
      "Tidak bisa terhubung ke server. Pastikan backend sedang berjalan.",
    );
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const pesan = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? "Terjadi kesalahan pada server.");
    throw new Error(pesan);
  }

  return body;
}

export const ambilSemuaSerial = () => kirim("/serial");

export const tambahSerial = (data) =>
  kirim("/serial", {
    method: "POST",
    body: JSON.stringify({
      judul: data.judul,
      tahun: Number(data.tahun),
      genre: data.genre,
      jumlahEpisode: Number(data.jumlahEpisode),
      status: data.status || undefined,
      sinopsis: data.sinopsis || undefined,
    }),
  });