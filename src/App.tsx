import { type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Layout from "./Layout";
import Shifts from "./views/Shifts";
import MyPage from "./Components/MyPage";
import Admin from "./views/Admin";
import UserSwitcher from "./views/Login";
import { useShifts } from "./hooks/useShifts";
import { mockUsers } from "./data/mockUsers";
import type { Shift } from "./types/shift";
import { AuthProvider, useAuth } from "./context/AuthContext";

const initialShifts: Shift[] = [
  {
    id: 1,
    title: "Toimistosiivous – Keskusta",
    customer: "Oy Keskustan Toimistot",
    address: "Mannerheimintie 10, Helsinki",
    city: "Helsinki",
    zipcode: "00900",
    date: "2026-12-03",
    startTime: "08:00",
    endTime: "12:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 2,
    title: "Porrassiivous – Kamppi",
    customer: "As Oy Kampinrinne",
    address: "Fredrikinkatu 48, Helsinki",
    city: "Helsinki",
    zipcode: "00900",
    date: "2026-12-03",
    startTime: "10:00",
    endTime: "13:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 3,
    title: "Myymäläsiivous – Kallio",
    customer: "Kallion Kukka ja Lahja Oy",
    address: "Hämeentie 29, Helsinki",
    city: "Helsinki",
    zipcode: "00900",
    date: "2026-12-04",
    startTime: "07:00",
    endTime: "10:30",
    status: "open",
    releaseStatus: "none",
  },
  {
  id: 4,
    title: "Toimistosiivous – Leppävaara",
    customer: "Leppävaaran Yritystalo Oy",
    address: "Läkkisepäntie 21",
    city: "Espoo",
    zipcode: "02650",
    date: "2026-12-04",
    startTime: "08:00",
    endTime: "12:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 5,
    title: "Kotisiivous – Tapiola",
    customer: "Matti Virtanen",
    address: "Tapionaukio 4",
    city: "Espoo",
    zipcode: "02100",
    date: "2026-12-04",
    startTime: "13:00",
    endTime: "16:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 6,
    title: "Porrassiivous – Matinkylä",
    customer: "As Oy Matinkylän Kulma",
    address: "Piispansilta 11",
    city: "Espoo",
    zipcode: "02230",
    date: "2026-12-05",
    startTime: "07:30",
    endTime: "11:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 7,
    title: "Kuntosalin ylläpitosiivous – Pasila",
    customer: "Tripla Fit Oy",
    address: "Ratapihakatu 15",
    city: "Helsinki",
    zipcode: "00520",
    date: "2026-12-05",
    startTime: "06:30",
    endTime: "10:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 8,
    title: "Liiketilan siivous – Ruoholahti",
    customer: "Länsisataman Kahvila Oy",
    address: "Porkkalankatu 24",
    city: "Helsinki",
    zipcode: "00180",
    date: "2026-12-06",
    startTime: "09:00",
    endTime: "12:30",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 9,
    title: "Toimistosiivous – Järvenpään keskusta",
    customer: "Keski-Uudenmaan Tili Oy",
    address: "Mannilantie 8",
    city: "Järvenpää",
    zipcode: "04400",
    date: "2026-12-06",
    startTime: "08:30",
    endTime: "12:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 10,
    title: "Kotisiivous – Kyrölä",
    customer: "Sanna Koskinen",
    address: "Kyröläntie 19",
    city: "Järvenpää",
    zipcode: "04420",
    date: "2026-12-07",
    startTime: "10:00",
    endTime: "13:30",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 11,
    title: "Paritalon siivous – Kauniainen",
    customer: "Lauri Lindholm",
    address: "Tunnelitie 6",
    city: "Kauniainen",
    zipcode: "02700",
    date: "2026-12-07",
    startTime: "08:00",
    endTime: "11:30",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 12,
    title: "Vastaanoton siivous – Kauniainen",
    customer: "Grani Fysio Oy",
    address: "Thurmaninpuistotie 10",
    city: "Kauniainen",
    zipcode: "02700",
    date: "2026-12-08",
    startTime: "14:00",
    endTime: "17:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 13,
    title: "Varaston sosiaalitilojen siivous – Kerava",
    customer: "Keravan Logistiikka Oy",
    address: "Kultasepänkatu 12",
    city: "Kerava",
    zipcode: "04250",
    date: "2026-12-08",
    startTime: "07:00",
    endTime: "10:30",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 14,
    title: "Porrassiivous – Kerava",
    customer: "As Oy Aleksintorni",
    address: "Aleksis Kiven tie 14",
    city: "Kerava",
    zipcode: "04200",
    date: "2026-12-09",
    startTime: "09:00",
    endTime: "12:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 15,
    title: "Omakotitalon siivous – Klaukkala",
    customer: "Heidi Nieminen",
    address: "Lepsämäntie 32",
    city: "Nurmijärvi",
    zipcode: "01800",
    date: "2026-12-09",
    startTime: "11:00",
    endTime: "15:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 16,
    title: "Toimistosiivous – Nurmijärvi",
    customer: "Nurmijärven Rakennusapu Oy",
    address: "Keskustie 25",
    city: "Nurmijärvi",
    zipcode: "01900",
    date: "2026-12-10",
    startTime: "08:00",
    endTime: "11:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 17,
    title: "Myymäläsiivous – Hyrylä",
    customer: "Tuusulan Puutarha & Koti Oy",
    address: "Hyryläntie 16",
    city: "Tuusula",
    zipcode: "04300",
    date: "2026-12-10",
    startTime: "12:30",
    endTime: "16:00",
    status: "open",
    releaseStatus: "none",
  },
  {
    id: 18,
    title: "Toimistosiivous – Tikkurila / Aviapolis",
    customer: "Lentokentän Palvelut Oy",
    address: "Aviabulevardi 4",
    city: "Vantaa",
    zipcode: "01530",
    date: "2026-12-11",
    startTime: "08:00",
    endTime: "12:00",
    status: "open",
    releaseStatus: "none",
  },
];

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
      <section className="w-full max-w-xl rounded-xl border border-amber-200 bg-white p-6 text-center shadow-sm">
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

const AppContent = () => {
  const { shifts, setShifts, resetShifts } = useShifts(initialShifts);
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