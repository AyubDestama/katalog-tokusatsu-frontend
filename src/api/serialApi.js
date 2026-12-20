const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

const TOKEN_KEY = "tokusatsu_access_token";
const USER_KEY = "tokusatsu_user";

export function ambilToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function ambilUserTersimpan() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function simpanSesi(accessToken, user) {
  try {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Abaikan jika penyimpanan browser tidak tersedia
  }
}

export function hapusSesi() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Abaikan jika penyimpanan browser tidak tersedia
  }
}

async function kirim(path, options = {}, { butuhAuth = false } = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers ?? {}),
  };

  if (butuhAuth) {
    const token = ambilToken();
    if (!token) {
      const err = new Error("Silakan login terlebih dahulu.");
      err.status = 401;
      throw err;
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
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
    const err = new Error(pesan);
    err.status = res.status;
    throw err;
  }

  return body;
}

export const ambilSemuaSerial = () => kirim("/serial");

export const ambilDetailTonton = (id) =>
  kirim(`/serial/${id}/tonton`, {}, { butuhAuth: true });

export const tambahSerial = (data) =>
  kirim(
    "/serial",
    {
      method: "POST",
      body: JSON.stringify({
        judul: data.judul,
        tahun: Number(data.tahun),
        genre: data.genre,
        jumlahEpisode: Number(data.jumlahEpisode),
        status: data.status || undefined,
        sinopsis: data.sinopsis || undefined,
      }),
    },
    { butuhAuth: true },
  );

export const ubahSerial = (id, data) =>
  kirim(
    `/serial/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        judul: data.judul,
        tahun: Number(data.tahun),
        genre: data.genre,
        jumlahEpisode: Number(data.jumlahEpisode),
        status: data.status || undefined,
        sinopsis: data.sinopsis || "",
      }),
    },
    { butuhAuth: true },
  );

export const hapusSerial = (id) =>
  kirim(
    `/serial/${id}`,
    {
      method: "DELETE",
    },
    { butuhAuth: true },
  );

export const registerAkun = (data) =>
  kirim("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nama: data.nama,
      email: data.email,
      password: data.password,
    }),
  });

export const loginAkun = (data) =>
  kirim("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: data.email,
      password: data.password,
    }),
  });

export const loginAdmin = (data) =>
  kirim("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({
      email: data.email,
      password: data.password,
    }),
  });

export const buatDrafAi = (catatan) =>
  kirim(
    "/ai/draf-serial",
    {
      method: "POST",
      body: JSON.stringify({ catatan }),
    },
    { butuhAuth: true },
  );
