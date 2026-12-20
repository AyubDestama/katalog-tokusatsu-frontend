import { useState } from "react";
import { loginAdmin } from "../api/serialApi.js";

function LoginAdminPage({ user, onAuthSuccess, onNavigate, onLogout }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState("");

  if (user?.role === "ADMIN") {
    return (
      <section className="halaman-auth" aria-label="Sudah masuk sebagai admin">
        <div className="kartu-auth kartu-auth-admin">
          <span className="role-badge role-admin auth-tag">Portal Admin</span>
          <h1>Sesi Admin Aktif</h1>
          <p className="auth-subjudul">
            Anda sudah masuk sebagai admin <strong>{user.nama}</strong>.
          </p>
          <div className="auth-aksi-baris">
            <button type="button" onClick={() => onNavigate("/admin")}>
              Buka Panel Admin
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
      const hasil = await loginAdmin({
        email: email.trim(),
        password,
      });

      onAuthSuccess(hasil.accessToken, hasil.user);
      onNavigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  };

  return (
    <section className="halaman-auth" aria-label="Halaman login admin">
      <div className="kartu-auth kartu-auth-admin">
        <span className="role-badge role-admin auth-tag">Khusus Admin</span>
        <h1>Login Admin</h1>
        <p className="auth-subjudul">
          Halaman ini khusus administrator untuk menambah, mengubah, menghapus
          serial, dan menggunakan fitur Draf AI.
        </p>

        {user && user.role !== "ADMIN" && (
          <div className="banner-warning-inline" role="status">
            <p>
              Anda sedang login sebagai penonton (<strong>{user.email}</strong>).
              Keluar terlebih dahulu atau langsung masuk menggunakan akun admin.
            </p>
            <button
              type="button"
              className="btn-sekunder btn-kecil"
              onClick={onLogout}
            >
              Keluar dari Akun User
            </button>
          </div>
        )}

        <form className="form-auth-vertikal" onSubmit={handleSubmit}>
          <label className="label-field">
            <span>Email Admin</span>
            <input
              type="email"
              name="admin-email"
              placeholder="admin@tokusatsu.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="label-field">
            <span>Password Admin</span>
            <input
              type="password"
              name="admin-password"
              placeholder="Masukkan password admin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <p className="pesan-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={memuat}>
            {memuat ? "Memverifikasi..." : "Masuk ke Panel Admin"}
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

export default LoginAdminPage;

