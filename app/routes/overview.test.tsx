import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Overview from "./overview";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock store
const mockSetSelectedTodoId = vi.fn();
vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({
    setSelectedTodoId: mockSetSelectedTodoId,
  }),
}));

// Mock api
vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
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

describe("Overview Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders stats cards correctly after data fetch", async () => {
    (api.get as any).mockResolvedValue({
      data: [
        { id: 1, title: "Task 1", isCompleted: false },
        { id: 2, title: "Task 2", isCompleted: true },
      ],
    });

    render(<Overview />, { wrapper });

    // Wait for the data to be reflected in stats
    await waitFor(() => {
      expect(screen.getByText("2")).toBeDefined(); // Total Tasks
    });

    // There should be two "1"s (Completed and Pending)
    expect(screen.getAllByText("1").length).toBeGreaterThanOrEqual(2);
  });

  it("renders recent tasks and handles click", async () => {
    (api.get as any).mockResolvedValue({
      data: [
        {
          id: 1,
          title: "Recent Task 1",
          isCompleted: false,
          dueDate: "2024-01-01",
        },
      ],
    });

    render(<Overview />, { wrapper });

    const task = await screen.findByText("Recent Task 1");

    fireEvent.click(
      task.closest("div[onClick]") || task.closest(".cursor-pointer")!,
    );
    expect(mockSetSelectedTodoId).toHaveBeenCalledWith(1);
  });
});
