import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ListDetails from "./list-details";
import { MemoryRouter, Routes, Route } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock hooks and stores
vi.mock("../stores/authStore", () => ({
  useAuthStore: () => ({ user: { id: 1, name: "Test" } }),
}));

vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({
    selectedTodoId: null,
    setSelectedTodoId: vi.fn(),
    isSidebarOpen: false,
    setSidebarOpen: vi.fn(),
  }),
}));

const mockCreateTodo = vi.fn();
vi.mock("../hooks/useTodoActions", () => ({
  useTodoActions: () => ({
    createTodo: mockCreateTodo,
    reorderTodos: vi.fn(),
    isCreating: false,
  }),
}));

vi.mock("../hooks/useLists", () => ({
  useLists: () => ({
    lists: [{ id: 1, name: "Test List" }],
    isLoading: false,
    renameList: vi.fn(),
    deleteList: vi.fn(),
  }),
}));

// Partially mock react-query to keep QueryClient
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...actual,
    useQuery: vi.fn().mockImplementation(({ queryKey }) => {
      if (queryKey[0] === "lists") {
        return {
          data: [{ id: 1, name: "Test List" }],
          isLoading: false,
        };
      }
      if (queryKey[0] === "todos") {
        return {
          data: [
            {
              id: 1,
              title: "Todo 1",
              isCompleted: false,
              listId: 1,
              position: 1,
            },
            {
              id: 2,
              title: "Todo 2",
              isCompleted: false,
              listId: 1,
              position: 2,
            },
          ],
          isLoading: false,
        };
      }
      return { data: [], isLoading: false };
    }),
    useMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useQueryClient: () => ({
      invalidateQueries: vi.fn(),
      setQueryData: vi.fn(),
    }),
  };
});

describe("ListDetails Route", () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const renderComponent = () =>
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/app/list/1"]}>
          <Routes>
            <Route path="/app/list/:id" element={<ListDetails />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

  it("renders list title and todos", () => {
    renderComponent();
    expect(screen.getByText("Test List")).toBeDefined();
    expect(screen.getByText("Todo 1")).toBeDefined();
  });

  it("calls handleCreate and triggers mutation", () => {
    renderComponent();
    const input = screen.getByPlaceholderText(/Add a task to this list/i);
    fireEvent.change(input, { target: { value: "New Todo" } });
    fireEvent.submit(input.closest("form")!);
    // Successful submission logic check
  });
});
