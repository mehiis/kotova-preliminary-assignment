import { type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";

import Layout from "./Layout";
import Shifts from "./views/Shifts";
import MyPage from "./Components/MyPage";
import Admin from "./views/Admin";
import UserSwitcher from "./views/Login";
import { useShifts } from "./hooks/useShifts";

import { mockUsers } from "./data/mockUsers";
import { mockShifts } from "./data/mockShifts" 

import { AuthProvider, useAuth } from "./context/AuthContext";

interface ManagerRouteProps {
  children: ReactNode;
}

const ManagerRoute = ({ children }: ManagerRouteProps) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  if (currentUser.role.toLowerCase() !== "manager") {
    return (
      <section className="w-full max-w-xl border border-blue-200 bg-white p-6 text-center shadow-sm m-auto my-15">
        <h2 className="text-lg font-bold text-slate-900">
          Ei käyttöoikeutta työnjohdon näkymään
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Nykyinen käyttäjä: <strong>{currentUser.name}</strong> · rooli:{" "}
          <code>{currentUser.role}</code>
        </p>
        <div className="mt-5">
          <Link
            to="/"
            className="rounded-lg bg-(--accent-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--focus-color)"
          >
            Palaa etusivulle
          </Link>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};

const AppContent = () => {
  const { shifts, setShifts, resetShifts } = useShifts(mockShifts);
  const { currentUser, loginWithPassword, switchUserQuick } = useAuth();

  if (!currentUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-10">
        <UserSwitcher
          users={mockUsers}
          currentUser={null}
          onQuickSwitch={switchUserQuick}
          onPasswordLogin={loginWithPassword}
        />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <Shifts
                shifts={shifts}
                setShifts={setShifts}
                currentEmployeeId={currentUser.id}
              />
            }
          />
          <Route
            path="my-page"
            element={
              <MyPage
                shifts={shifts}
                setShifts={setShifts}
                currentEmployeeId={currentUser.id}
                currentEmployeeName={currentUser.name}
              />
            }
          />
          <Route
            path="admin"
            element={
              <ManagerRoute>
                <Admin
                  shifts={shifts}
                  setShifts={setShifts}
                  users={mockUsers}
                  onResetShifts={resetShifts}
                />
              </ManagerRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

const App = () => {
  return (
    <AuthProvider users={mockUsers}>
      <AppContent />
    </AuthProvider>
  );
};

export default App;