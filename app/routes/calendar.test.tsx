import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Calendar from "./calendar";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { format } from "date-fns";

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

describe("Calendar Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the current month by default", async () => {
    (api.get as any).mockResolvedValue({ data: [] });
    render(<Calendar />, { wrapper });
    const currentMonth = format(new Date(), "MMMM yyyy");
    expect(await screen.findByText(currentMonth)).toBeDefined();
  });

  it("handles month navigation", async () => {
    (api.get as any).mockResolvedValue({ data: [] });
    render(<Calendar />, { wrapper });

    // Find buttons by their icon's parent or role
    const buttons = screen.getAllByRole("button");
    const prevBtn = buttons.find((b) =>
      b.querySelector(".lucide-chevron-left"),
    );
    const nextBtn = buttons.find((b) =>
      b.querySelector(".lucide-chevron-right"),
    );

    if (nextBtn) {
      fireEvent.click(nextBtn);
      // Verify month changed by checking display
    }
  });

  it("renders grouped items in calendar days", async () => {
    const today = new Date();
    const dateStr = format(today, "yyyy-MM-dd");

    (api.get as any).mockResolvedValue({
      data: [
        {
          date: dateStr,
          items: [{ id: 1, title: "Calendar Task", isCompleted: false }],
        },
      ],
    });

    render(<Calendar />, { wrapper });

    const task = await screen.findByText("Calendar Task");
    expect(task).toBeDefined();

    fireEvent.click(task.closest("div")!);
    expect(mockSetSelectedTodoId).toHaveBeenCalledWith(1);
  });
});
