import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Register from "./register";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock useNavigate
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

const queryClient = new QueryClient();

describe("Register Route", () => {
  it("renders register form", () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Register />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByPlaceholderText("John Doe")).toBeDefined();
    expect(screen.getByPlaceholderText("name@example.com")).toBeDefined();
    expect(
      screen.getByRole("button", { name: /create account/i }),
    ).toBeDefined();
  });
});
