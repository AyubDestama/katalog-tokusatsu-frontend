import { useEffect, useState } from "react";
import Header from "./components/Header";
import Ringkasan from "./components/Ringkasan";
import FormTambah from "./components/FormTambah";
import DaftarSerial from "./components/DaftarSerial";
import { ambilSemuaSerial, tambahSerial } from "./api/serialApi.js";

function App() {
  const [daftarSerial, setDaftarSerial] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    ambilSemuaSerial()
      .then(setDaftarSerial)
      .catch((err) => setPesanError(err.message))
      .finally(() => setMemuat(false));
  }, []);

  const handleTambah = async (serialBaru) => {
    try {
      setPesanError("");
      const tersimpan = await tambahSerial(serialBaru);
      setDaftarSerial((lama) => [...lama, tersimpan]);
    } catch (err) {
      setPesanError(err.message);
    }
  };

  const total = daftarSerial.length;
  const totalTamat = daftarSerial.filter((s) => s.status === "Tamat").length;
  const totalTayang = total - totalTamat;

  return (
    <div className="container">
      <Header
        judul="Katalog Tokusatsu"
        subjudul="Kumpulan serial Kamen Rider, Super Sentai, dan Ultraman"
      />
      <Ringkasan total={total} totalTamat={totalTamat} totalTayang={totalTayang} />
      <FormTambah onTambah={handleTambah} />
      {pesanError && <p className="pesan-error">{pesanError}</p>}
      {memuat ? (
        <p>Memuat data serial...</p>
      ) : (
        <DaftarSerial daftar={daftarSerial} />
      )}
    </div>
  );
}

export default App;