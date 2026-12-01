import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { currentUser, logout } = useAuth();

  return (
    <div className="caret-transparent w-full min-w-90 pt-3 pb-2 px-5 flex mx-auto max-w-295">
      <Link to="/" aria-label="Homepage" className="">
        <svg
          viewBox="0 0 3700 3700"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-19 w-19 shrink-0 mr-10 xl:mr-40"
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

      <nav className="flex justify-between items-center">
        <ul className="flex justify-around items-center mr-10">
          <li className="mr-10">
            <Link to="/" className="py-1 text-xl">
              Etusivu
            </Link>
          </li>

          {currentUser?.role === "worker" && (
            <li className="mr-10">
              <Link to="/my-page" className="py-1 text-xl">
                Omat vuorot
              </Link>
            </li>
          )}

          {currentUser?.role === "manager" && (
            <li className="mr-10">
              <Link to="/admin" className="py-1 text-xl">
                Vuorolisäys
              </Link>
            </li>
          )}

          <li className="mr-10">
            <button type="button" className="py-1 text-xl cursor-pointer" onClick={logout}>
              Kirjaudu ulos
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default NavBar;