import { useState } from "react";
import type { TodoItem } from "../types";
import {
  CheckCircle2,
  Circle,
  Calendar,
  Paperclip,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTodoStore } from "../stores/todoStore";
import { useTodoActions } from "../hooks/useTodoActions";

interface TodoCardProps {
  item: TodoItem;
  onAddChild?: (parentId: number) => void;
  isChild?: boolean;
  depth?: number;
  isDropTarget?: boolean;
  isFlat?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: (id: number) => void;
}

export default function TodoCard({
  item,
  onAddChild,
  isChild,
  depth = 0,
  isDropTarget,
  isFlat,
  isExpanded,
  onToggleExpand,
}: TodoCardProps) {
  const { setSelectedTodoId } = useTodoStore();
  const { toggleTodo, deleteTodo } = useTodoActions();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    opacity: isDragging ? 0.5 : 1,
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleTodo({ id: item.id, isCompleted: !item.isCompleted });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTodo(item.id);
    }
  };

  const handleOpenDetails = () => {
    setSelectedTodoId(item.id);
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group bg-card rounded-2xl border transition-all cursor-pointer select-none",
        isChild ? "mt-2" : "mt-0",
        isDropTarget
          ? "border-primary border-2 shadow-lg scale-[1.02]"
          : "border-border shadow-sm hover:border-primary/30",
        isDragging && "opacity-0", // Hide original when dragging
      )}
      style={{
        ...style,
        marginLeft: `${depth * 2}rem`,
      }}
      onClick={handleOpenDetails}
    >
      <div className="flex items-center p-4">
        <div
          {...attributes}
          {...listeners}
          className="mr-3 text-muted-foreground/30 hover:text-muted-foreground cursor-grab active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical size={18} />
        </div>

        <button
          onClick={handleToggle}
          className={cn(
            "mr-4 transition-colors",
            item.isCompleted
              ? "text-green-500"
              : "text-muted-foreground group-hover:text-primary",
          )}
        >
          {item.isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
        </button>

        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-medium truncate transition-all",
              item.isCompleted && "line-through text-muted-foreground",
            )}
          >
            {item.title}
          </h3>
          <div className="flex items-center mt-1 space-x-4 text-xs text-muted-foreground">
            {item.dueDate && (
              <span className="flex items-center text-primary font-medium">
                <Calendar size={12} className="mr-1" />
                {format(new Date(item.dueDate), "MMM d")}
              </span>
            )}
            {item.attachments && item.attachments.length > 0 && (
              <span className="flex items-center">
                <Paperclip size={12} className="mr-1" />
                {item.attachments.length}
              </span>
            )}
            {item.children && item.children.length > 0 && (
              <span className="flex items-center">
                <Plus size={12} className="mr-1" />
                {item.children.length} subtasks
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {item.children && item.children.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand?.(item.id);
              }}
              className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground transition-colors"
            >
              {isExpanded ? (
                <ChevronDown size={18} />
              ) : (
                <ChevronRight size={18} />
              )}
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddChild?.(item.id);
            }}
            className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground opacity-0 group-hover:opacity-100 transition-all"
            title="Add subtask"
          >
            <Plus size={18} />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground group-hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
            title="Delete task"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {!isFlat && isExpanded && item.children && item.children.length > 0 && (
        <div className="pb-4">
          {item.children.map((child) => (
            <TodoCard
              key={child.id}
              item={child}
              onAddChild={onAddChild}
              isChild
              isExpanded={false} // Default for recursive calls if not controlled
            />
          ))}
        </div>
      )}
    </div>
  );
}
