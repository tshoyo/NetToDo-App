import { describe, it, expect } from "vitest";
import { buildTree, flattenTree } from "./treeUtils";
import type { TodoItem } from "../types";

describe("treeUtils", () => {
  const mockItems: TodoItem[] = [
    {
      id: 1,
      title: "Task 1",
      isCompleted: false,
      listId: 1,
      position: 1,
      isDeleted: false,
    },
    {
      id: 2,
      title: "Subtask 1.1",
      isCompleted: false,
      listId: 1,
      parentId: 1,
      position: 1,
      isDeleted: false,
    },
    {
      id: 3,
      title: "Task 2",
      isCompleted: false,
      listId: 1,
      position: 2,
      isDeleted: false,
    },
  ];

  describe("buildTree", () => {
    it("should correctly nest items based on parentId", () => {
      const tree = buildTree(mockItems);
      expect(tree).toHaveLength(2);
      expect(tree[0].id).toBe(1);
      expect(tree[0].children).toHaveLength(1);
      expect(tree[0].children![0].id).toBe(2);
      expect(tree[1].id).toBe(3);
    });

    it("should handle empty list", () => {
      expect(buildTree([])).toEqual([]);
    });
  });

  describe("flattenTree", () => {
    it("should flatten a tree correctly with expansion", () => {
      const tree = buildTree(mockItems);
      const expandedIds = new Set([1]);
      const flat = flattenTree(tree, expandedIds);

      expect(flat).toHaveLength(3);
      expect(flat[0].id).toBe(1);
      expect(flat[0].depth).toBe(0);
      expect(flat[1].id).toBe(2);
      expect(flat[1].depth).toBe(1);
      expect(flat[2].id).toBe(3);
      expect(flat[2].depth).toBe(0);
    });

    it("should skip children if parent is not expanded", () => {
      const tree = buildTree(mockItems);
      const expandedIds = new Set<number>();
      const flat = flattenTree(tree, expandedIds);

      expect(flat).toHaveLength(2);
      expect(flat.some((i) => i.id === 2)).toBe(false);
    });
  });
});
