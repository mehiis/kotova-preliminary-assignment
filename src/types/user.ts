export type UserRole = "worker" | "manager";

export interface User {
  id: string;
  name: string;
  email: string;
  pnumber: string;
  password: string;
  role: UserRole;
}