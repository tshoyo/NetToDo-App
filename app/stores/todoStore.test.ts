import { describe, it, expect, beforeEach } from "vitest";
import { useTodoStore } from "./todoStore";

describe("todoStore", () => {
  beforeEach(() => {
    // Reset store state
    useTodoStore.setState({
      selectedTodoId: null,
      isSidebarOpen: false,
    });
  });

  it("should have initial state", () => {
    const state = useTodoStore.getState();
    expect(state.selectedTodoId).toBeNull();
    expect(state.isSidebarOpen).toBe(false);
  });

  it("should set selected todo id and open sidebar", () => {
    const { setSelectedTodoId } = useTodoStore.getState();

    setSelectedTodoId(123);

    const state = useTodoStore.getState();
    expect(state.selectedTodoId).toBe(123);
    expect(state.isSidebarOpen).toBe(true);
  });

  it("should close sidebar when setting selected todo id to null", () => {
    const { setSelectedTodoId } = useTodoStore.getState();

    setSelectedTodoId(123);
    setSelectedTodoId(null);

    const state = useTodoStore.getState();
    expect(state.selectedTodoId).toBeNull();
    expect(state.isSidebarOpen).toBe(false);
  });

  it("should set sidebar open status", () => {
    const { setSidebarOpen } = useTodoStore.getState();

    setSidebarOpen(true);
    expect(useTodoStore.getState().isSidebarOpen).toBe(true);

    setSidebarOpen(false);
    expect(useTodoStore.getState().isSidebarOpen).toBe(false);
  });

  it("should close sidebar and clear selection", () => {
    const { setSelectedTodoId, closeSidebar } = useTodoStore.getState();

    setSelectedTodoId(123);
    closeSidebar();

    const state = useTodoStore.getState();
    expect(state.selectedTodoId).toBeNull();
    expect(state.isSidebarOpen).toBe(false);
  });
});
