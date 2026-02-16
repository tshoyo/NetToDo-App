import { create } from "zustand";

interface TodoState {
  selectedTodoId: number | null;
  isSidebarOpen: boolean;
  setSelectedTodoId: (id: number | null) => void;
  setSidebarOpen: (isOpen: boolean) => void;
  closeSidebar: () => void;
}

export const useTodoStore = create<TodoState>((set) => ({
  selectedTodoId: null,
  isSidebarOpen: false,
  setSelectedTodoId: (id) => set({ selectedTodoId: id, isSidebarOpen: !!id }),
  setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
  closeSidebar: () => set({ isSidebarOpen: false, selectedTodoId: null }),
}));
