export type UserRole = "worker" | "manager";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Vain paikallista frontend-demoa varten
  role: UserRole;
}