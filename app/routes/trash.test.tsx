import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Trash from "./trash";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock hooks and stores
const mockSetSelectedTodoId = vi.fn();
vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({
    setSelectedTodoId: mockSetSelectedTodoId,
  }),
}));

const mockRestoreTodo = vi.fn();
const mockPermanentlyDeleteTodo = vi.fn();
vi.mock("../hooks/useTodoActions", () => ({
  useTodoActions: () => ({
    restoreTodo: mockRestoreTodo,
    permanentlyDeleteTodo: mockPermanentlyDeleteTodo,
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

describe("Trash Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders deleted items", async () => {
    (api.get as any).mockResolvedValue({
      data: [{ id: 1, title: "Deleted Task", description: "Old description" }],
    });

    render(<Trash />, { wrapper });

    expect(await screen.findByText("Deleted Task")).toBeDefined();
    expect(screen.getByText("Old description")).toBeDefined();
  });

  it("handles restore functionality", async () => {
    (api.get as any).mockResolvedValue({
      data: [{ id: 1, title: "To Restore" }],
    });

    render(<Trash />, { wrapper });

    const restoreBtn = await screen.findByText("Restore");
    fireEvent.click(restoreBtn);
    expect(mockRestoreTodo).toHaveBeenCalledWith(1);
  });

  it("handles destroy functionality with confirmation", async () => {
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
    (api.get as any).mockResolvedValue({
      data: [{ id: 1, title: "To Destroy" }],
    });

    render(<Trash />, { wrapper });

    const destroyBtn = await screen.findByText("Destroy");
    fireEvent.click(destroyBtn);
    expect(window.confirm).toHaveBeenCalled();
    expect(mockPermanentlyDeleteTodo).toHaveBeenCalledWith(1);
  });

  it("renders empty state when trash is empty", async () => {
    (api.get as any).mockResolvedValue({ data: [] });

    render(<Trash />, { wrapper });

    expect(await screen.findByText(/Trash is empty/i)).toBeDefined();
  });
});
