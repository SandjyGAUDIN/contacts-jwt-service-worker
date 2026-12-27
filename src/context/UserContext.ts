import { createContext, useContext } from "react";
import type { User } from "../types/auth";

interface UserContextValue {
  logout: () => void;
  user: User | null;
}

export function logout(): void {
  navigator.serviceWorker.ready
    .then(({ active }) => {
      active?.postMessage({ type: "LOGOUT" });
    })
    .catch(reportError);
}

export const UserContext = createContext<UserContextValue>({
  logout,
  user: null,
});

// eslint-disable-next-line one-var
export const useUser = (): User | null => useContext(UserContext).user;

// eslint-disable-next-line one-var
export const useLogout = (): (() => void) => useContext(UserContext).logout;
