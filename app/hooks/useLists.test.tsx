import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useLists } from "./useLists";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import api from "../lib/api";
import React from "react";

vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
    put: vi.fn(),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe("useLists", () => {
  it("should fetch lists", async () => {
    (api.get as any).mockResolvedValue({ data: [{ id: 1, name: "List 1" }] });
    const { result } = renderHook(() => useLists(), { wrapper });
    
    await waitFor(() => {
      expect(result.current.lists).toHaveLength(1);
      expect(result.current.lists[0].name).toBe("List 1");
    });
  });

  it("should call api.post when createList is called", async () => {
    (api.post as any).mockResolvedValue({ data: { id: 2, name: "New List" } });
    const { result } = renderHook(() => useLists(), { wrapper });
    
    await result.current.createList("New List");
    
    expect(api.post).toHaveBeenCalledWith("/todolists", { name: "New List" });
  });
});
