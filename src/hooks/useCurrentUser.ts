import { useEffect, useState } from "react";
import type { User } from "../types/user";


const CURRENT_USER_KEY = "kotova_current_user_v1";

export const useCurrentUser = (users: User[]) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedId = window.localStorage.getItem(CURRENT_USER_KEY);
      if (!savedId) return null;
      return users.find((u) => u.id === savedId) ?? null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(CURRENT_USER_KEY, currentUser.id);
      } else {
        window.localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ohitetaan tallennusvirheet demossa
    }
  }, [currentUser]);

  const loginWithPassword = (email: string, password: string): string | null => {
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    );
    if (!found) {
      return "Sähköposti tai salasana ei täsmää mock-käyttäjiin.";
    }
    setCurrentUser(found);
    return null;
  };

  const switchUserQuick = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) setCurrentUser(found);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return {
    currentUser,
    loginWithPassword,
    switchUserQuick,
    logout,
  };
};