import { useState } from "react";
import { loginAkun, registerAkun } from "../api/serialApi.js";

function AuthPanel({ user, onAuthSuccess, onLogout }) {
  const [mode, setMode] = useState("login");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return (
      <section className="auth-panel auth-aktif" aria-label="Status akun">
        <div>
          <strong>Masuk sebagai {user.nama}</strong>
          <span className="auth-email">{user.email}</span>
        </div>
        <button type="button" className="btn-sekunder" onClick={onLogout}>
          Keluar
        </button>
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
          ? await registerAkun({ nama: nama.trim(), email: email.trim(), password })
          : await loginAkun({ email: email.trim(), password });

      onAuthSuccess(hasil.accessToken, hasil.user);
      setNama("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  };

  return (
    <section className="auth-panel" aria-label="Autentikasi pengguna">
      <div className="auth-header">
        <h2>{mode === "login" ? "Masuk untuk Fitur AI" : "Daftar Akun Baru"}</h2>
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setMode((prev) => (prev === "login" ? "register" : "login"));
            setError("");
          }}
        >
          {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
        </button>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "register" && (
          <input
            type="text"
            name="nama"
            placeholder="Nama lengkap"
            aria-label="Nama lengkap"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          name="email"
          placeholder="Email"
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          name="password"
          placeholder={mode === "register" ? "Password (min. 8 karakter)" : "Password"}
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={mode === "register" ? 8 : 1}
          required
        />
        <button type="submit" disabled={memuat}>
          {memuat
            ? "Memproses..."
            : mode === "login"
              ? "Masuk"
              : "Daftar"}
        </button>
      </form>
      {error && <p className="pesan-error">{error}</p>}
    </section>
  );
}

export default AuthPanel;
