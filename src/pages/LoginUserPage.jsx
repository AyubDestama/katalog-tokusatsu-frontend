import { useState } from "react";
import { loginAkun, registerAkun } from "../api/serialApi.js";
import { tujuanAman } from "../hooks/useRouter.js";

function LoginUserPage({ user, query, onAuthSuccess, onNavigate, onLogout }) {
  const modeAwal = query.get("mode") === "register" ? "register" : "login";
  const nextUrl = tujuanAman(query.get("next"), "/");
  const diarahkanUntukTonton = nextUrl.startsWith("/tonton/");

  const [mode, setMode] = useState(modeAwal);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return (
      <section className="halaman-auth" aria-label="Sudah masuk">
        <div className="kartu-auth">
          <h1>Anda Sudah Masuk</h1>
          <p className="auth-subjudul">
            Saat ini Anda masuk sebagai <strong>{user.nama}</strong> ({user.email}).
          </p>
          <div className="auth-aksi-baris">
            <button
              type="button"
              onClick={() => onNavigate(user.role === "ADMIN" ? "/admin" : nextUrl)}
            >
              {user.role === "ADMIN" ? "Ke Panel Admin" : "Lanjutkan"}
            </button>
            <button type="button" className="btn-sekunder" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMemuat(true);

    try {
      const hasil =
        mode === "register"
          ? await registerAkun({
              nama: nama.trim(),
              email: email.trim(),
              password,
            })
          : await loginAkun({
              email: email.trim(),
              password,
            });

      onAuthSuccess(hasil.accessToken, hasil.user);
      onNavigate(nextUrl, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  };

  return (
    <section className="halaman-auth" aria-label="Halaman login penonton">
      <div className="kartu-auth">
        <span className="role-badge role-user auth-tag">Akun Penonton</span>
        <h1>
          {mode === "register" ? "Buat Akun Penonton" : "Masuk untuk Menonton"}
        </h1>
        <p className="auth-subjudul">
          {mode === "register"
            ? "Daftar akun untuk menonton seluruh koleksi serial Tokusatsu."
            : "Masuk dengan akun penonton Anda untuk membuka pemutar episode."}
        </p>

        {diarahkanUntukTonton && (
          <p className="banner-info" role="status">
            Silakan masuk atau buat akun terlebih dahulu untuk menonton serial yang dipilih.
          </p>
        )}

        <div className="tab-auth" role="tablist" aria-label="Mode autentikasi user">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "tab-btn tab-aktif" : "tab-btn"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={mode === "register" ? "tab-btn tab-aktif" : "tab-btn"}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Buat Akun
          </button>
        </div>

        <form className="form-auth-vertikal" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="label-field">
              <span>Nama Lengkap</span>
              <input
                type="text"
                name="nama"
                placeholder="Contoh: Yusuke Godai"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
              />
            </label>
          )}

          <label className="label-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="label-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              placeholder={
                mode === "register" ? "Minimal 8 karakter" : "Masukkan password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={mode === "register" ? 8 : 1}
              required
            />
          </label>

          {error && (
            <p className="pesan-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={memuat}>
            {memuat
              ? "Memproses..."
              : mode === "register"
                ? "Daftar & Lanjut Menonton"
                : "Masuk"}
          </button>
        </form>

        <div className="auth-footer">
          <button
            type="button"
            className="btn-link"
            onClick={() => onNavigate("/")}
          >
            ← Kembali ke Katalog
          </button>
        </div>
      </div>
    </section>
  );
}

export default LoginUserPage;

