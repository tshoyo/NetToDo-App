import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useTodoActions } from "./useTodoActions";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import api from "../lib/api";
import React from "react";

// Mock api
vi.mock("../lib/api", () => ({
  default: {
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    post: vi.fn(),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe("useTodoActions", () => {
  it("should call api.post when createTodo is called", async () => {
    (api.post as any).mockResolvedValue({ data: { id: 1, title: "New" } });
    const { result } = renderHook(() => useTodoActions(), { wrapper });
    
    result.current.createTodo({ title: "New", listId: 1 });
    
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/todoitems", expect.objectContaining({ title: "New" }));
    });
  });

  it("should call api.patch when toggleTodo is called", async () => {
    (api.patch as any).mockResolvedValue({});
    const { result } = renderHook(() => useTodoActions(), { wrapper });
    
    result.current.toggleTodo({ id: 1, isCompleted: true });
    
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith("/todoitems/1/complete", true);
    });
  });

  it("should call api.delete when deleteTodo is called", async () => {
    (api.delete as any).mockResolvedValue({});
    const { result } = renderHook(() => useTodoActions(), { wrapper });
    
    result.current.deleteTodo(1);
    
    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith("/todoitems/1");
    });
  });
});
