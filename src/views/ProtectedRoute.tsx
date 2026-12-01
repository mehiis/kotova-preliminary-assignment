import type { ReactNode } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types/user";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  redirectTo?: string;
}

const ProtectedRoute = ({
  allowedRoles,
  children,
  redirectTo,
}: ProtectedRouteProps) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  const hasAccess = allowedRoles.includes(currentUser.role);

  if (!hasAccess) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    return (
      <section className="w-full max-w-xl rounded-xl border border-amber-200 bg-white p-6 text-center shadow-sm">
        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Rajoitettu näkymä
        </span>
        <h2 className="mt-3 text-lg font-bold text-slate-900">
          Ei käyttöoikeutta työnjohdon näkymään
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Tämä sivu on tarkoitettu vain työnjohdolle (<code>manager</code>).
          Nykyinen tilisi (<strong>{currentUser.name}</strong> ·{" "}
          <code>{currentUser.role}</code>) ei sisällä työnjohdon oikeuksia.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Palaa avoimiin vuoroihin
          </Link>
        </div>

      </section>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;