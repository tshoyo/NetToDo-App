import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "./home";
import { MemoryRouter } from "react-router";
import React from "react";

// Mock auth store to control logged in state
const mockLogout = vi.fn();
vi.mock("../stores/authStore", () => ({
  useAuthStore: (fn: any) => {
    const state = {
      user: null,
      logout: mockLogout,
      token: null,
      _hasHydrated: true,
    };
    return fn ? fn(state) : state;
  },
}));

describe("Home Route", () => {
  it("renders landing page content", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Organize your life with/i)).toBeDefined();
    expect(screen.getByText(/Precision/i)).toBeDefined();
  });

  it("renders CTA links", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Get Started for Free/i)).toBeDefined();
    expect(screen.getByText(/Sign In/i)).toBeDefined();
  });
});
