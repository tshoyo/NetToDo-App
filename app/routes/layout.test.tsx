import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import Layout from "./layout";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock Sidebar and TaskDetailsSidebar
vi.mock("../components/Sidebar", () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));
vi.mock("../components/TaskDetailsSidebar", () => ({
  default: () => <div data-testid="task-details">TaskDetails</div>,
}));

// Mock store
const mockSetAuth = vi.fn();
vi.mock("../stores/authStore", () => ({
  useAuthStore: () => ({
    token: "fake-token",
    _hasHydrated: true,
    user: { name: "Test" },
    setAuth: mockSetAuth,
  }),
}));

vi.mock("../stores/themeStore", () => ({
  useThemeStore: () => ({ theme: "light" }),
}));

const queryClient = new QueryClient();

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
);

describe("Layout Route", () => {
  it("renders Sidebar and Main content area when hydrated and logged in", async () => {
    render(<Layout />, { wrapper });

    await waitFor(() => {
      expect(screen.getByTestId("sidebar")).toBeDefined();
      expect(screen.getByTestId("task-details")).toBeDefined();
    });
  });
});
