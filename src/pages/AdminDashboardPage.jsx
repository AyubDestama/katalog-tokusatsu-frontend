import { useState } from "react";
import FormTambah from "../components/FormTambah";
import Ringkasan from "../components/Ringkasan";

function AdminDashboardPage({
  user,
  daftarSerial,
  ringkasan,
  episodePerSerial,
  memuat,
  pesanError,
  onTambah,
  onUpdate,
  onHapus,
  onNavigate,
}) {
  const [serialEdit, setSerialEdit] = useState(null);
  const [pesanSukses, setPesanSukses] = useState("");

  if (!user) {
    return (
      <section className="halaman-auth" aria-label="Akses admin diperlukan">
        <div className="kartu-auth kartu-auth-admin">
          <span className="role-badge role-admin auth-tag">Khusus Admin</span>
          <h1>Login Admin Diperlukan</h1>
          <p className="auth-subjudul">
            Silakan masuk melalui halaman login admin untuk mengelola katalog
            serial.
          </p>
          <div className="auth-aksi-baris">
            <button type="button" onClick={() => onNavigate("/admin/login")}>
              Ke Login Admin
            </button>
            <button
              type="button"
              className="btn-sekunder"
              onClick={() => onNavigate("/")}
            >
              Kembali ke Katalog
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <section className="halaman-auth" aria-label="Akses ditolak">
        <div className="kartu-auth kartu-auth-admin">
          <span className="role-badge role-user auth-tag">Akses Ditolak</span>
          <h1>Halaman Khusus Admin</h1>
          <p className="auth-subjudul">
            Akun Anda (<strong>{user.email}</strong>) adalah akun penonton dan
            tidak memiliki izin untuk menambah, mengedit, atau menghapus serial.
          </p>
          <div className="auth-aksi-baris">
            <button type="button" onClick={() => onNavigate("/")}>
              Kembali ke Katalog
            </button>
            <button
              type="button"
              className="btn-sekunder"
              onClick={() => onNavigate("/admin/login")}
            >
              Login Admin
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleTambah = async (data) => {
    setPesanSukses("");
    const ok = await onTambah(data);
    if (ok) {
      setPesanSukses(`Serial "${data.judul}" berhasil ditambahkan.`);
    }
    return ok;
  };

  const handleUpdate = async (id, data) => {
    setPesanSukses("");
    const ok = await onUpdate(id, data);
    if (ok) {
      setSerialEdit(null);
      setPesanSukses(`Serial "${data.judul}" berhasil diperbarui.`);
    }
    return ok;
  };

  const handleHapus = async (serial) => {
    const yakin = window.confirm(
      `Hapus serial "${serial.judul}" secara permanen?`,
    );
    if (!yakin) return;

    setPesanSukses("");
    const ok = await onHapus(serial.id);
    if (ok) {
      if (serialEdit?.id === serial.id) {
        setSerialEdit(null);
      }
      setPesanSukses(`Serial "${serial.judul}" berhasil dihapus.`);
    }
  };

  return (
    <section className="panel-admin" aria-label="Dashboard admin">
      <header className="admin-header">
        <div>
          <span className="role-badge role-admin">Dashboard Admin</span>
          <h1>Kelola Katalog Tokusatsu</h1>
          <p className="auth-subjudul">
            Tambah serial baru (manual atau draf AI), edit detail, dan kelola
            jumlah episode per serial.
          </p>
        </div>
      </header>

      <Ringkasan
        total={ringkasan.total}
        totalTamat={ringkasan.totalTamat}
        totalTayang={ringkasan.totalTayang}
        episodePerSerial={episodePerSerial}
      />

      {pesanSukses && (
        <p className="pesan-sukses" role="status">
          {pesanSukses}
        </p>
      )}
      {pesanError && (
        <p className="pesan-error" role="alert">
          {pesanError}
        </p>
      )}

      <FormTambah
        key={serialEdit?.id ?? "tambah-baru"}
        serialEdit={serialEdit}
        onTambah={handleTambah}
        onUpdate={handleUpdate}
        onBatalEdit={() => setSerialEdit(null)}
        sudahLogin={user.role === "ADMIN"}
      />

      <section className="panel-tabel-admin" aria-label="Tabel data serial">
        <div className="episode-per-serial-header">
          <h2>Daftar Serial ({daftarSerial.length})</h2>
          <span>Klik Edit untuk mengubah data serial</span>
        </div>

        {memuat ? (
          <p className="kosong">Memuat data serial...</p>
        ) : daftarSerial.length === 0 ? (
          <p className="kosong">Belum ada data serial di database.</p>
        ) : (
          <div className="tabel-scroll">
            <table className="tabel-admin">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Genre</th>
                  <th>Tahun</th>
                  <th>Episode</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftarSerial.map((serial) => (
                  <tr key={serial.id}>
                    <td>
                      <strong>{serial.judul}</strong>
                    </td>
                    <td>{serial.genre}</td>
                    <td>{serial.tahun}</td>
                    <td>{serial.jumlahEpisode} ep</td>
                    <td>
                      <span
                        className={
                          serial.status === "Tayang"
                            ? "badge-status badge-tayang"
                            : "badge-status"
                        }
                      >
                        {serial.status}
                      </span>
                    </td>
                    <td>
                      <div className="aksi-tabel">
                        <button
                          type="button"
                          className="btn-sekunder btn-kecil"
                          onClick={() => {
                            setSerialEdit(serial);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-sekunder btn-kecil"
                          onClick={() => onNavigate(`/tonton/${serial.id}`)}
                        >
                          Tonton
                        </button>
                        <button
                          type="button"
                          className="btn-hapus btn-kecil"
                          onClick={() => handleHapus(serial)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default AdminDashboardPage;

