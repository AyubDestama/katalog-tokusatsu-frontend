function Navbar({ pathname, user, onNavigate, onLogout }) {
  const isAdmin = user?.role === "ADMIN";

  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <button
        type="button"
        className="brand-btn"
        onClick={() => onNavigate("/")}
      >
        Katalog Tokusatsu
      </button>

      <div className="nav-aksi">
        {pathname !== "/" && (
          <button
            type="button"
            className="btn-link-nav"
            onClick={() => onNavigate("/")}
          >
            Katalog
          </button>
        )}

        {user ? (
          <>
            <span className="nav-user">
              {user.nama}
              <span
                className={
                  isAdmin ? "role-badge role-admin" : "role-badge role-user"
                }
              >
                {isAdmin ? "Admin" : "User"}
              </span>
            </span>
            {isAdmin && pathname !== "/admin" && (
              <button
                type="button"
                className="btn-sekunder btn-kecil"
                onClick={() => onNavigate("/admin")}
              >
                Panel Admin
              </button>
            )}
            <button
              type="button"
              className="btn-sekunder btn-kecil"
              onClick={onLogout}
            >
              Keluar
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn-kecil"
              onClick={() => onNavigate("/login")}
            >
              Masuk / Daftar
            </button>
            <button
              type="button"
              className="btn-sekunder btn-kecil"
              onClick={() => onNavigate("/admin/login")}
            >
              Login Admin
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

