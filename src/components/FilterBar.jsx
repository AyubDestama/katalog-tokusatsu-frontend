import { DAFTAR_GENRE, DAFTAR_STATUS } from "../utils/serialUtils.js";

function FilterBar({
  kataKunci,
  onKataKunciChange,
  genre,
  onGenreChange,
  status,
  onStatusChange,
  onReset,
}) {
  const adaFilter = kataKunci.trim() !== "" || genre !== "Semua" || status !== "Semua";

  return (
    <section className="filter-bar" aria-label="Pencarian dan filter serial">
      <input
        type="search"
        placeholder="Cari judul atau sinopsis..."
        aria-label="Cari judul atau sinopsis serial"
        value={kataKunci}
        onChange={(e) => onKataKunciChange(e.target.value)}
      />
      <select
        aria-label="Filter genre"
        value={genre}
        onChange={(e) => onGenreChange(e.target.value)}
      >
        <option value="Semua">Semua Genre</option>
        {DAFTAR_GENRE.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="Semua">Semua Status</option>
        {DAFTAR_STATUS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      {adaFilter && (
        <button type="button" className="btn-sekunder" onClick={onReset}>
          Reset
        </button>
      )}
    </section>
  );
}

export default FilterBar;
