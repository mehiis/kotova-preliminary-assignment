import { type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./Layout";
import Shifts from "./views/Shifts";
import MyPage from "./Components/MyPage";
import Admin from "./views/Admin";
import UserSwitcher from "./views/Login";
import { useShifts } from "./hooks/useShifts";

import { mockUsers } from "./data/mockUsers";
import { mockShifts } from "./data/mockShifts";

import { AuthProvider, useAuth } from "./context/AuthContext";

interface ManagerRouteProps {
  children: ReactNode;
}

const ManagerRoute = ({ children }: ManagerRouteProps) => {
  const { currentUser } = useAuth();

  if (!currentUser || currentUser.role.toLowerCase() !== "manager") {
    return <Navigate to="/" replace />;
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
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider users={mockUsers}>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;