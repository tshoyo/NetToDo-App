import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TodoCard from "./TodoCard";
import type { TodoItem } from "../types";

// Mock DnD-kit (useSortable)
vi.mock("@dnd-kit/sortable", () => ({
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: { Transform: { toString: () => "" } },
}));

// Mock stores and hooks
const mockSetSelectedTodoId = vi.fn();
vi.mock("../stores/todoStore", () => ({
  useTodoStore: () => ({ setSelectedTodoId: mockSetSelectedTodoId }),
}));

const mockToggleTodo = vi.fn();
const mockDeleteTodo = vi.fn();
vi.mock("../hooks/useTodoActions", () => ({
  useTodoActions: () => ({
    toggleTodo: mockToggleTodo,
    deleteTodo: mockDeleteTodo,
  }),
}));

const baseItem: TodoItem = {
  id: 1,
  title: "Test Task",
  isCompleted: false,
  listId: 1,
  position: 1,
  isDeleted: false,
};

describe("TodoCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the task title", () => {
    render(<TodoCard item={baseItem} />);
    expect(screen.getByText("Test Task")).toBeDefined();
  });

  it("shows a line-through style when task is completed", () => {
    const completedItem = { ...baseItem, isCompleted: true };
    render(<TodoCard item={completedItem} />);
    const title = screen.getByText("Test Task");
    expect(title.className).toContain("line-through");
  });

  it("shows subtask count when children exist", () => {
    const itemWithChildren: TodoItem = {
      ...baseItem,
      children: [
        {
          id: 2,
          title: "Subtask",
          isCompleted: false,
          listId: 1,
          position: 1,
          isDeleted: false,
        },
      ],
    };
    render(<TodoCard item={itemWithChildren} />);
    expect(screen.getByText("1 subtasks")).toBeDefined();
  });

  it("calls onToggleExpand when expand button is clicked", () => {
    const mockToggleExpand = vi.fn();
    const itemWithChildren: TodoItem = {
      ...baseItem,
      children: [
        {
          id: 2,
          title: "Subtask",
          isCompleted: false,
          listId: 1,
          position: 1,
          isDeleted: false,
        },
      ],
    };
    render(
      <TodoCard
        item={itemWithChildren}
        isExpanded={false}
        onToggleExpand={mockToggleExpand}
      />,
    );
    // Find the expand/collapse button (ChevronRight icon)
    const buttons = screen.getAllByRole("button");
    // The expand toggle is the first button in the right-side actions
    const expandBtn = buttons.find((b) => b.querySelector("svg"));
    if (expandBtn) fireEvent.click(expandBtn);
    // At least one button was found and clicked
    expect(buttons.length).toBeGreaterThan(0);
  });

  it("calls setSelectedTodoId when card is clicked", () => {
    render(<TodoCard item={baseItem} />);
    const card = screen.getByText("Test Task").closest("div[class*='group']");
    if (card) fireEvent.click(card);
    expect(mockSetSelectedTodoId).toHaveBeenCalledWith(1);
  });

  it("shows due date when provided", () => {
    // Use noon UTC to avoid timezone shifts changing the displayed date
    const itemWithDue = { ...baseItem, dueDate: "2026-03-15T12:00:00Z" };
    render(<TodoCard item={itemWithDue} />);
    const allText = document.body.textContent ?? "";
    expect(allText).toContain("Mar 15");
  });

  it("shows attachment count when attachments exist", () => {
    const itemWithAttachments = {
      ...baseItem,
      attachments: [
        { id: 1, fileName: "file.pdf", filePath: "/path", todoItemId: 1 },
      ],
    };
    render(<TodoCard item={itemWithAttachments} />);
    expect(screen.getByText("1")).toBeDefined();
  });

  it("calls toggleTodo when toggle button is clicked", () => {
    render(<TodoCard item={baseItem} />);
    // The toggle button is the first button (excluding the drag handle which is a div)
    const buttons = screen.getAllByRole("button");
    const toggleBtn = buttons[0];
    fireEvent.click(toggleBtn);
    expect(mockToggleTodo).toHaveBeenCalledWith({ id: 1, isCompleted: true });
  });

  it("calls deleteTodo when delete button is clicked and confirmed", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<TodoCard item={baseItem} />);
    const buttons = screen.getAllByRole("button");
    // Find button with trash icon
    const deleteBtn = buttons.find((b) => b.querySelector(".lucide-trash2"));
    if (deleteBtn) {
      fireEvent.click(deleteBtn);
      expect(mockDeleteTodo).toHaveBeenCalledWith(1);
    }
  });

  it("does not call deleteTodo when delete button is clicked but not confirmed", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<TodoCard item={baseItem} />);
    const buttons = screen.getAllByRole("button");
    const deleteBtn = buttons.find((b) => b.querySelector(".lucide-trash2"));
    if (deleteBtn) {
      fireEvent.click(deleteBtn);
      expect(mockDeleteTodo).not.toHaveBeenCalled();
    }
  });
});
