import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Login from "./login";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock useAuthStore
vi.mock("../stores/authStore", () => ({
  useAuthStore: () => ({
    login: vi.fn(),
    setAuth: vi.fn(),
    isLoading: false,
    error: null,
  }),
}));

// Mock useNavigate
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

const queryClient = new QueryClient();

describe("Login Route", () => {
  it("renders login form", () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByPlaceholderText("name@example.com")).toBeDefined();
    expect(screen.getByPlaceholderText("••••••••")).toBeDefined();
    expect(screen.getByRole("button", { name: /Sign in/i })).toBeDefined();
  });
});
