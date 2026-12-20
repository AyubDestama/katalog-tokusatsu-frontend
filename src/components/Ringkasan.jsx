function Ringkasan({ total, totalTamat, totalTayang, episodePerSerial = [] }) {
  return (
    <section className="ringkasan-wrapper" aria-label="Ringkasan katalog">
      <div className="ringkasan ringkasan-tiga">
        <div className="ringkasan-item">
          <strong>{total}</strong>
          <span>Total Serial</span>
        </div>
        <div className="ringkasan-item">
          <strong>{totalTamat}</strong>
          <span>Tamat</span>
        </div>
        <div className="ringkasan-item">
          <strong>{totalTayang}</strong>
          <span>Masih Tayang</span>
        </div>
      </div>

      <div className="episode-per-serial" aria-label="Total episode per serial">
        <div className="episode-per-serial-header">
          <h2>Total Episode per Serial</h2>
          <span>{episodePerSerial.length} serial</span>
        </div>
        {episodePerSerial.length === 0 ? (
          <p className="episode-kosong">Belum ada data episode serial.</p>
        ) : (
          <ul className="daftar-episode-serial">
            {episodePerSerial.map((item) => (
              <li key={item.id} className="item-episode-serial">
                <div className="item-episode-info">
                  <strong>{item.judul}</strong>
                  <span>
                    {item.genre} • {item.status}
                  </span>
                </div>
                <span className="pill-episode">{item.jumlahEpisode} episode</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default Ringkasan;
