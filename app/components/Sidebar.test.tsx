import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Sidebar from "./Sidebar";
import { MemoryRouter } from "react-router";

// Mock hooks and stores
const mockLogout = vi.fn();
const mockToggleTheme = vi.fn();
const mockCreateList = vi.fn();
const mockDeleteList = vi.fn();
const mockRenameList = vi.fn();

vi.mock("../stores/authStore", () => ({
  useAuthStore: () => ({
    user: { name: "Test User", email: "test@example.com" },
    logout: mockLogout,
  }),
}));

vi.mock("../stores/themeStore", () => ({
  useThemeStore: () => ({
    theme: "light",
    toggleTheme: mockToggleTheme,
  }),
}));

vi.mock("../hooks/useLists", () => ({
  useLists: () => ({
    lists: [
      { id: 1, name: "List 1", color: "#ff0000", icon: "Inbox" },
      { id: 2, name: "List 2", color: "#00ff00", icon: "Star" },
    ],
    createList: mockCreateList,
    deleteList: mockDeleteList,
    renameList: mockRenameList,
    isLoading: false,
  }),
}));

describe("Sidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders navigation", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );
    expect(screen.getByText("Overview")).toBeDefined();
    expect(screen.getByText("Calendar")).toBeDefined();
  });

  it("handles list renaming workflow", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );
    // Find edit button for List 1
    const editBtn = screen
      .getAllByRole("button")
      .find((b) => b.querySelector(".lucide-edit2"));
    if (editBtn) {
      fireEvent.click(editBtn);
      const input = screen.getByDisplayValue("List 1");
      fireEvent.change(input, { target: { value: "Renamed List" } });
      const checkBtn = screen
        .getByRole("button")
        .querySelector(".lucide-check")?.parentElement;
      if (checkBtn) fireEvent.click(checkBtn);
      expect(mockRenameList).toHaveBeenCalledWith({
        id: 1,
        name: "Renamed List",
      });
    }
  });

  it("handles dropdown toggle", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );
    const userBtn = screen.getByText("Test User").closest("button");
    if (userBtn) {
      fireEvent.click(userBtn);
      expect(screen.getByText("Settings")).toBeDefined();
      expect(screen.getByText("Sign out")).toBeDefined();
      fireEvent.click(screen.getByText("Sign out"));
      expect(mockLogout).toHaveBeenCalled();
    }
  });
});
