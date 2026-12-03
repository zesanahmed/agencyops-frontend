import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Desktop sidebar collapsed (icons only) or expanded. Pure UI preference, safe to persist. */
interface SidebarState {
  collapsed: boolean;
  toggle: () => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist((set) => ({ collapsed: false, toggle: () => set((s) => ({ collapsed: !s.collapsed })) }), { name: "agencyops-sidebar" }),
);
