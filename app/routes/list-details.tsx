import { useNavigate, useParams } from "react-router";
import { buildTree, flattenTree } from "../lib/treeUtils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem, TodoList } from "../types";
import TodoCard from "../components/TodoCard";
import { useState, useRef } from "react";
import { Plus, Loader2, Edit2, Trash2, Check, X } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useTodoActions } from "../hooks/useTodoActions";
import { useLists } from "../hooks/useLists";

export function meta() {
  return [{ title: "NetToDo | List Details" }];
}

export default function ListDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { reorderTodos } = useTodoActions();
  const { renameList, deleteList } = useLists();
  const [newItemTitle, setNewItemTitle] = useState("");
  const [parentId, setParentId] = useState<number | undefined>(undefined);
  const [isEditingList, setIsEditingList] = useState(false);
  const [editListName, setEditListName] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const expansionTimerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { data: lists } = useQuery<TodoList[]>({
    queryKey: ["lists", "all"],
    queryFn: async () => {
      const response = await api.get("/todolists");
      return response.data;
    },
  });

  const list = lists?.find((l) => l.id === Number(id));

  const { data: todos, isLoading } = useQuery<TodoItem[]>({
    queryKey: ["todos", "list", id],
    queryFn: async () => {
      const response = await api.get(`/todoitems?listId=${id}`);
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newItem: {
      title: string;
      listId: number;
      parentId?: number;
    }) => {
      const response = await api.post("/todoitems", newItem);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewItemTitle("");
      setParentId(undefined);
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    createMutation.mutate({
      title: newItemTitle,
      listId: Number(id),
      parentId,
    });
  };

  const handleRenameList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editListName.trim() || !id) return;
    try {
      await renameList({ id: Number(id), name: editListName });
      setIsEditingList(false);
    } catch (err) {
      console.error("Failed to rename list", err);
    }
  };

  const handleDeleteList = async () => {
    if (!id) return;
    if (
      confirm(
        "Are you sure you want to delete this list? This will remove all tasks as well.",
      )
    ) {
      try {
        await deleteList(Number(id));
        navigate("/app");
      } catch (err) {
        console.error("Failed to delete list", err);
      }
    }
  };

  const tree = buildTree(todos || []);
  const flatItems = flattenTree(tree, expandedIds);

  const [dropTargetId, setDropTargetId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const [offsetLeft, setOffsetLeft] = useState(0);

  const handleDragMove = (event: any) => {
    setOffsetLeft(event.delta.x);
  };

  const handleDragOver = (event: any) => {
    const { over } = event;
    if (over) {
      const overId = over.id as number;
      const overItem = flatItems.find((i) => i.id === overId);

      if (
        overItem &&
        overItem.children &&
        overItem.children.length > 0 &&
        !expandedIds.has(overId)
      ) {
        if (!expansionTimerRef.current) {
          expansionTimerRef.current = setTimeout(() => {
            setExpandedIds((prev) => new Set(prev).add(overId));
            expansionTimerRef.current = null;
          }, 500);
        }
      } else if (expansionTimerRef.current) {
        clearTimeout(expansionTimerRef.current);
        expansionTimerRef.current = null;
      }
    } else if (expansionTimerRef.current) {
      clearTimeout(expansionTimerRef.current);
      expansionTimerRef.current = null;
    }
  };

  const [activeItem, setActiveItem] = useState<TodoItem | null>(null);

  const handleDragStart = (event: any) => {
    const { active } = event;
    const item = flatItems.find((i) => i.id === active.id);
    if (item) setActiveItem(item);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDropTargetId(null);
    setActiveItem(null);
    setOffsetLeft(0);
    if (expansionTimerRef.current) {
      clearTimeout(expansionTimerRef.current);
      expansionTimerRef.current = null;
    }

    if (active && over) {
      const activeId = active.id as number;
      const overId = over.id as number;

      const oldIndex = flatItems.findIndex((i) => i.id === activeId);
      const newIndex = flatItems.findIndex((i) => i.id === overId);

      const movedItem = flatItems[oldIndex];
      const newFlatItems = arrayMove(flatItems, oldIndex, newIndex);

      // Reparenting logic based on indentation (offsetLeft)
      const depthChange = Math.round(offsetLeft / 32); // 32px = 2rem
      let newDepth = (movedItem.depth || 0) + depthChange;

      // Calculate boundaries for newDepth
      const itemAbove = newIndex > 0 ? newFlatItems[newIndex - 1] : null;
      if (itemAbove) {
        newDepth = Math.min(newDepth, itemAbove.depth + 1);
      } else {
        newDepth = 0;
      }
      newDepth = Math.max(0, newDepth);

      // Determine newParentId based on newDepth
      let newParentId: number | undefined = undefined;
      if (newDepth > 0 && itemAbove) {
        if (newDepth > itemAbove.depth) {
          newParentId = itemAbove.id;
        } else {
          let current: (TodoItem & { depth: number }) | null = itemAbove;
          while (current && current.depth > newDepth) {
            current = flatItems.find((i) => i.id === current?.parentId) || null;
          }
          newParentId = current?.parentId || undefined;
        }
      }

      // CRITICAL: Update the moved item's parent in the flat list so the filter finds it
      newFlatItems[newIndex] = {
        ...newFlatItems[newIndex],
        parentId: newParentId,
      };

      // Group by new parent to calculate positions correctly
      const newSiblings = newFlatItems.filter(
        (i) => (i.parentId || undefined) === newParentId,
      );

      const reorderPayload = newSiblings.map((item, index) => ({
        id: item.id,
        position: index,
        parentId: newParentId,
      }));

      reorderTodos(reorderPayload);

      // Optimistic update
      queryClient.setQueryData(
        ["todos", "list", id],
        (old: TodoItem[] | undefined) => {
          if (!old) return old;
          return old.map((item) => {
            const update = reorderPayload.find((u) => u.id === item.id);
            if (update) {
              return {
                ...item,
                position: update.position,
                parentId: update.parentId ?? null,
              };
            }
            return item;
          });
        },
      );
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div className="flex-1 mr-4">
          {isEditingList ? (
            <form onSubmit={handleRenameList} className="flex items-center">
              <input
                autoFocus
                className="text-4xl font-extrabold tracking-tight bg-transparent border-b-2 border-primary outline-none w-full"
                value={editListName}
                onChange={(e) => setEditListName(e.target.value)}
              />
              <button type="submit" className="ml-2 p-2 text-green-500">
                <Check size={24} />
              </button>
              <button
                type="button"
                onClick={() => setIsEditingList(false)}
                className="ml-2 p-2 text-muted-foreground"
              >
                <X size={24} />
              </button>
            </form>
          ) : (
            <div className="flex items-center group">
              <h1 className="text-4xl font-extrabold tracking-tight">
                {list?.name}
              </h1>
              <button
                onClick={() => {
                  setIsEditingList(true);
                  setEditListName(list?.name || "");
                }}
                className="ml-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
              >
                <Edit2 size={20} />
              </button>
              <button
                onClick={handleDeleteList}
                className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              >
                <Trash2 size={20} />
              </button>
            </div>
          )}
          <p className="mt-2 text-muted-foreground">
            {todos?.length || 0} tasks
          </p>
        </div>
        {/* <div className="flex items-center space-x-2">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <input
              type="text"
              placeholder="Search tasks..."
              className="pl-10 pr-4 py-2 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>
          <button className="p-2 bg-card border border-border rounded-xl hover:bg-secondary transition-colors">
            <Filter size={20} />
          </button>
        </div> */}
      </header>

      <div className="bg-card rounded-2xl border border-border p-2 focus-within:ring-2 focus-within:ring-primary transition-all">
        <form onSubmit={handleCreate} className="flex items-center">
          <div className="p-2 text-primary">
            <Plus size={24} />
          </div>
          <input
            type="text"
            placeholder={
              parentId ? "Add subtask..." : "Add a task to this list..."
            }
            className="flex-1 bg-transparent border-none outline-none py-3 px-2 text-lg"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
          />
          {parentId && (
            <button
              type="button"
              onClick={() => setParentId(undefined)}
              className="px-3 py-1 mr-2 text-xs font-semibold bg-secondary text-muted-foreground rounded-full"
            >
              Cancel Subtask
            </button>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending || !newItemTitle.trim()}
            className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all mr-1"
          >
            {createMutation.isPending ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Add"
            )}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-16 bg-muted animate-pulse rounded-2xl border border-border"
            />
          ))
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={flatItems.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {flatItems.map((item) => (
                  <TodoCard
                    key={item.id}
                    item={item}
                    depth={item.depth}
                    isDropTarget={dropTargetId === item.id}
                    isFlat
                    isExpanded={expandedIds.has(item.id)}
                    onToggleExpand={toggleExpand}
                    onAddChild={(id) => {
                      setParentId(id);
                    }}
                  />
                ))}
              </div>
            </SortableContext>
            <DragOverlay>
              {activeItem ? (
                <div
                  className="w-[450px] opacity-80 rotate-2 pointer-events-none"
                  style={{
                    marginLeft: `${
                      Math.max(
                        0,
                        ((activeItem as any).depth || 0) +
                          Math.round(offsetLeft / 32),
                      ) * 2
                    }rem`,
                  }}
                >
                  <TodoCard item={activeItem} depth={0} isFlat />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </div>
  );
}
