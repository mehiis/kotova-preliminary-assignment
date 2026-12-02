import type { User } from "../types/user";

export const mockUsers: User[] = [
  {
    id: "emp-1",
    name: "Terttu Työntekijä",
    email: "terttu@kotova.fi",
    pnumber: "+358 11 123 4567",
    password: "demo123",
    role: "worker",
  },
  {
    id: "emp-2",
    name: "Saku Siivooja",
    email: "saku@kotova.fi",
    pnumber: "+358 99 765 4321",
    password: "demo123",
    role: "worker",
  },
  {
    id: "mgr-1",
    name: "Jonna Johtaja",
    email: "jonna@kotova.fi",
    pnumber: "+358 40 000 0000",
    password: "demo123",
    role: "manager",
  },
];