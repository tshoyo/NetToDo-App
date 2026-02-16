import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Profile from "./profile";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock store
const mockSetAuth = vi.fn();
const mockLogout = vi.fn();
vi.mock("../stores/authStore", () => ({
  useAuthStore: Object.assign(
    () => ({
      user: { name: "Test User", email: "test@example.com" },
      setAuth: mockSetAuth,
      logout: mockLogout,
      token: "fake-token",
    }),
    {
      getState: () => ({ token: "fake-token" }),
    },
  ),
}));

// Mock api
vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import api from "../lib/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
);

describe("Profile Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders user profile data from store", async () => {
    render(<Profile />, { wrapper });
    expect(screen.getByDisplayValue("Test User")).toBeDefined();
    expect(screen.getByDisplayValue("test@example.com")).toBeDefined();
  });

  it("handles profile update", async () => {
    (api.put as any).mockResolvedValue({
      data: { name: "Updated User", email: "updated@example.com" },
    });

    render(<Profile />, { wrapper });

    const nameInput = screen.getByDisplayValue("Test User");
    fireEvent.change(nameInput, { target: { value: "Updated User" } });

    const saveBtn = screen.getByRole("button", { name: /Save Changes/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        "/profile",
        expect.objectContaining({ name: "Updated User" }),
      );
      expect(mockSetAuth).toHaveBeenCalled();
    });
  });

  it("handles account deletion", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    (api.delete as any).mockResolvedValue({});

    render(<Profile />, { wrapper });

    const deleteBtn = screen.getByText(/Delete Account/i);
    fireEvent.click(deleteBtn);

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith("/profile");
      expect(mockLogout).toHaveBeenCalled();
    });
  });
});
