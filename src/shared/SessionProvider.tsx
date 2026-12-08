/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useSessionPersistence } from "./hooks/useSessionPersistence";

const SessionContext = createContext<ReturnType<typeof useSessionPersistence> | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [started, setStarted] = useState(pathname === "/" || pathname === "/plan");
  useEffect(() => {
    if (pathname === "/" || pathname === "/plan") setStarted(true);
  }, [pathname]);
  const session = useSessionPersistence(started);
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionProvider is missing.");
  return session;
}
