import { type ReactNode, useEffect, useState } from "react";
import type { ServiceWorkerMessage, User } from "../types/auth";
import { logout, UserContext } from "./UserContext";

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const handleMessage = ({ data }: MessageEvent<ServiceWorkerMessage>) => {
      if (data.type === "LOGGED_IN") {
        setUser(data.payload);
      } else {
        setUser(null);
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);
    navigator.serviceWorker.startMessages();

    navigator.serviceWorker.ready
      .then(({ active }) => {
        active?.postMessage({ type: "INIT" });
      })
      .catch(reportError);

    return () => {
      navigator.serviceWorker.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <UserContext.Provider value={{ logout, user }}>
      {children}
    </UserContext.Provider>
  );
};
