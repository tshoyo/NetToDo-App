import { describe, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Import all routes
import Calendar from "./calendar";
import Home from "./home";
import Layout from "./layout";
import ListDetails from "./list-details";
import Overview from "./overview";
import Profile from "./profile";
import Trash from "./trash";

// Mock everything they might need
vi.mock("../stores/authStore", () => ({
  useAuthStore: (fn: any) =>
    fn
      ? fn({ user: { name: "Test" }, setAuth: vi.fn() })
      : { user: { name: "Test" }, setAuth: vi.fn() },
}));

vi.mock("../stores/themeStore", () => ({
  useThemeStore: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));

vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({
    selectedTodoId: null,
    setSelectedTodoId: vi.fn(),
    isSidebarOpen: false,
    setSidebarOpen: vi.fn(),
    closeSidebar: vi.fn(),
  }),
}));

vi.mock("../hooks/useLists", () => ({
  useLists: () => ({ lists: [], isLoading: false, createList: vi.fn() }),
}));

vi.mock("../hooks/useTodoActions", () => ({
  useTodoActions: () => ({
    createTodo: vi.fn(),
    updateTodo: vi.fn(),
    toggleTodo: vi.fn(),
    deleteTodo: vi.fn(),
  }),
}));

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({ id: "1" }),
    useSearchParams: () => [new URLSearchParams(), vi.fn()],
  };
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
);

describe("Route Smoke Tests", () => {
  it("renders Calendar", () => {
    render(<Calendar />, { wrapper: Wrapper });
  });
  it("renders Home", () => {
    render(<Home />, { wrapper: Wrapper });
  });
  it("renders Layout", () => {
    render(<Layout />, { wrapper: Wrapper });
  });
  it("renders ListDetails", () => {
    render(<ListDetails />, { wrapper: Wrapper });
  });
  it("renders Overview", () => {
    render(<Overview />, { wrapper: Wrapper });
  });
  it("renders Profile", () => {
    render(<Profile />, { wrapper: Wrapper });
  });
  it("renders Trash", () => {
    render(<Trash />, { wrapper: Wrapper });
  });
});
