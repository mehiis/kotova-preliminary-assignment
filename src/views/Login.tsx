import type { User } from "../types/user";

interface UserSwitcherProps {
  users: User[];
  currentUser: User | null;
  onQuickSwitch: (userId: string) => void;
  onPasswordLogin: (email: string, password: string) => string | null;
  onResetShifts?: () => void;
}

const Login = ({
  users,
  onQuickSwitch,
  onResetShifts,
}: UserSwitcherProps) => {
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
      <div className="flex flex-wrap items-center gap-2 border-slate-100 pb-3 justify-center">

        <label className="justify-center items-center gap-2 text-sm text-slate-600">
          <span>Valitse käyttäjä (pikakirjautuminen): </span>
        </label>
          <div className="flex gap-2">
            {users.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  onQuickSwitch(u.id);
                }}
                className="border px-3 py-1.5 text-xs font-medium transition-colors text-(--primary-color) bg-(--accent-color) hover:bg-(--focus-color) cursor-pointer">
                {u.name} ({u.role})
              </button>
            ))}
          </div>
      </div>
    </div>

        {onResetShifts && (
      <button
        type="button"
        onClick={onResetShifts}
        className="self-start bg-red-200 px-3.5 py-2 mt-5 text-xs font-semibold text-red-800 hover:bg-red-300 cursor-pointer sm:self-auto"
      >
        Nollaa demo
      </button>
    )}

    <p className="mt-3 text-sm text-red-600">Tämä ei ole virallinen Kotova portaali!</p>
    <p className="text-sm">GitHub: <a href="https://github.com/mehiis/kotova-preliminary-assignment" target="_blank" rel="noopener noreferrer"> https://github.com/mehiis/kotova-preliminary-assignment</a></p>
    </>
  );
};

export default Login;