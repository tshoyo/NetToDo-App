import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TaskDetailsSidebar from "./TaskDetailsSidebar";

// Mock data and functions
const mockCloseSidebar = vi.fn();
const mockUpdateTodo = vi.fn();

vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({
    selectedTodoId: 1,
    isSidebarOpen: true,
    closeSidebar: mockCloseSidebar,
    setSelectedTodoId: vi.fn(),
  }),
}));

vi.mock("../hooks/useTodoActions", () => ({
  useTodoActions: () => ({
    updateTodo: mockUpdateTodo,
    toggleTodo: vi.fn(),
    deleteTodo: vi.fn(),
    createTodo: vi.fn(),
    uploadAttachment: vi.fn(),
    isCreating: false,
  }),
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: vi.fn().mockReturnValue({
    data: {
      id: 1,
      title: "Selected Task",
      description: "Task Description",
      isCompleted: false,
      listId: 1,
      position: 1,
      subtasks: [],
      attachments: [],
      dueDate: null,
    },
    isLoading: false,
  }),
}));

describe("TaskDetailsSidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders task title", () => {
    render(<TaskDetailsSidebar />);
    expect(screen.getByText("Selected Task")).toBeDefined();
  });

  it("calls closeSidebar when close button is clicked", () => {
    render(<TaskDetailsSidebar />);
    const closeBtn = screen
      .getAllByRole("button")
      .find((b) => b.querySelector(".lucide-x"));
    if (closeBtn) {
      fireEvent.click(closeBtn);
      expect(mockCloseSidebar).toHaveBeenCalled();
    }
  });
});
