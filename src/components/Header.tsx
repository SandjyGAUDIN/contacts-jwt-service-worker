import React from "react";
import { useLogout, useUser } from "../context/UserContext";

const Header = ({ children }: { children: React.ReactNode }) => {
  const logout = useLogout(),
    user = useUser();

  return (
    <header className="bg-slate-900 text-white shadow-md px-6 py-4 flex items-center justify-between">
      <div className="text-xl font-bold tracking-wide">{children}</div>
      {user && (
        <button type="button" onClick={logout}>
          Déconnexion
        </button>
      )}
    </header>
  );
};

export default Header;
