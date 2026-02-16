import type { TodoItem } from "../types";

export const buildTree = (items: TodoItem[]): TodoItem[] => {
  const map: Record<number, TodoItem> = {};
  items.forEach((item) => {
    map[item.id] = { ...item, children: [] };
  });
  const roots: TodoItem[] = [];
  items.forEach((item) => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children!.push(map[item.id]);
    } else {
      roots.push(map[item.id]);
    }
  });
  return roots;
};

export const flattenTree = (
  items: TodoItem[],
  expandedIds: Set<number>,
  depth = 0,
): (TodoItem & { depth: number })[] => {
  let result: (TodoItem & { depth: number })[] = [];
  const sorted = [...items].sort((a, b) => a.position - b.position);
  sorted.forEach((item) => {
    result.push({ ...item, depth });
    if (expandedIds.has(item.id) && item.children && item.children.length > 0) {
      result = result.concat(
        flattenTree(item.children, expandedIds, depth + 1),
      );
    }
  });
  return result;
};
