import { useState, type FormEvent } from "react";
import type { User } from "../types/user";

interface UserSwitcherProps {
  users: User[];
  currentUser: User | null;
  onQuickSwitch: (userId: string) => void;
  onPasswordLogin: (email: string, password: string) => string | null;
}

const Login = ({
  users,
  onQuickSwitch,
  onPasswordLogin,
}: UserSwitcherProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = onPasswordLogin(email, password);
    setError(err);
    if (!err) setPassword("");
  };

  return (
    <>
        <div className="mb-6 flex flex-col items-center justify-center text-center">
          <svg
            viewBox="0 0 3700 3700"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="mb-5 h-30 w-auto"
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

      <h1 className="text-xl font-bold tracking-tight text-slate-900">
        Kotova – Vuoronhallinta ( Minidemo )
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Kirjaudu sisään jatkaaksesi portaaliin.
      </p>
    </div>

    <div className="w-full max-w-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3 justify-center">

        <label className="justify-center items-center gap-2 text-sm text-slate-600">
          <span>Valitse käyttäjä (pikakirjautuminen): </span>
        </label>
          <div className="flex gap-2">
            {users.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setError(null);
                  onQuickSwitch(u.id);
                }}
                className="border px-3 py-1.5 text-xs font-medium transition-colors text-(--primary-color) bg-(--accent-color) hover:bg-(--focus-color) cursor-pointer">
                {u.name} ({u.role})
              </button>
            ))}
          </div>

      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="etunimi@Kotova.fi"
          required
          className="rounded-sm border border-slate-300 px-3 py-2 text-sm text-slate-900 cursor-pointer"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Salasana: 'demo123'"
          required
          className="rounded-sm border border-slate-300 px-3 py-2 text-sm text-slate-900 cursor-pointer"
        />
        <button
          type="submit"
          className="rounded-sm bg-(--accent-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
        >
          Kirjaudu
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>

    <p className="mt-3 text-sm text-red-600">Tämä ei ole virallinen Kotova portaali!</p>
    <p className="text-sm">GitHub: <a href="https://github.com/mehiis/kotova-preliminary-assignment" target="_blank" rel="noopener noreferrer"> https://github.com/mehiis/kotova-preliminary-assignment</a></p>
    </>
  );
};

export default Login;