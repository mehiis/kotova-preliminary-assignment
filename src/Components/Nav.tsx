import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
;

const NavBar = () => {
  const { currentUser, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
  logout();
  navigate("/", { replace: true });
  };

  return (
    <header className="caret-transparent w-full min-w-90 pt-3 pb-2 px-5 mx-auto max-w-295">
      <div className="flex items-center justify-between md:justify-start">
        <Link to="/" aria-label="Homepage" onClick={closeMenu}>
          <svg
            viewBox="0 0 3700 3700"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-14 w-14 md:h-19 md:w-19 shrink-0 md:mr-10 xl:mr-40"
          >
            <circle cx="1850" cy="1850" r="1850" fill="#1A1D38" />
            <path
              d="M1720 2502H1451V1134H1720V1650L2112 1134H2416L1924 1785L2315.46 2288H1977.51L1720 1957V2502Z"
              fill="#fff"
            />
            <path
              d="M2482 2502H2144L2054.53 2387H2392.5L2482 2502Z"
              fill="#fff"
            />
          </svg>
        </Link>

        {/* MOBILE NAV */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Sulje valikko" : "Avaa valikko"}
          className="md:hidden border-slate-300 p-2.5 text-slate-800 cursor-pointer"
        >
          {menuOpen ? (
            <svg
              className="h-9 w-9"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              className="h-9 w-9"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center">
          <ul className="flex items-center gap-10">
            <li>
              <Link to="/" className="py-1 text-xl hover:underline">
                Etusivu
              </Link>
            </li>

            {currentUser?.role === "worker" && (
              <li>
                <Link to="/my-page" className="py-1 text-xl hover:underline">
                  Omat vuorot
                </Link>
              </li>
            )}

            {currentUser?.role === "manager" && (
              <li>
                <Link to="/admin" className="py-1 text-xl hover:underline">
                  Vuorohallinta
                </Link>
              </li>
            )}

            <li>
            <button
              type="button"
              className="py-1 text-xl cursor-pointer hover:underline"
              onClick={handleLogout}
            >
              Kirjaudu ulos
            </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* MOBILE LIST */}
      {menuOpen && (
        <nav className="md:hidden mt-3 pt-3">
          <ul className="flex flex-col gap-3 text-lg">
            <li>
              <Link to="/" onClick={closeMenu} className="block py-1">
                Etusivu
              </Link>
            </li>

            {currentUser?.role === "worker" && (
              <li>
                <Link to="/my-page" onClick={closeMenu} className="block py-1">
                  Omat vuorot
                </Link>
              </li>
            )}

            {currentUser?.role === "manager" && (
              <li>
                <Link to="/admin" onClick={closeMenu} className="block py-1">
                  Vuorohallinta
                </Link>
              </li>
            )}

            <li className="pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
                className="py-1 text-left w-full cursor-pointer"
              >
                Kirjaudu ulos
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};

export default NavBar;