"use client";
import { createContext, useContext, useState } from "react";

interface SidebarCtx { toggle: () => void }
const SidebarContext = createContext<SidebarCtx>({ toggle: () => {} });
export const useSidebar = () => useContext(SidebarContext);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <SidebarContext.Provider value={{ toggle: () => setOpen((p) => !p) }}>
      {children}
    </SidebarContext.Provider>
  );
}
