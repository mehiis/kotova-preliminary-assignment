import type { User } from "../types/user";

export const mockUsers: User[] = [
  {
    id: "emp-1",
    name: "Aino Virtanen",
    email: "aino@kotova.fi",
    password: "demo123",
    role: "worker",
  },
  {
    id: "emp-2",
    name: "Mikko Korhonen",
    email: "mikko@kotova.fi",
    password: "demo123",
    role: "worker",
  },
  {
    id: "mgr-1",
    name: "Sanna Laine",
    email: "sanna@kotova.fi",
    password: "admin123",
    role: "manager",
  },
];