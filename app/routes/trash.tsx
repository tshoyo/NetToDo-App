import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem } from "../types";
import { Trash2, RotateCcw, AlertTriangle } from "lucide-react";
import { useTodoStore } from "../stores/todoStore";
import { useTodoActions } from "../hooks/useTodoActions";

export function meta() {
  return [{ title: "NetToDo | Trash" }];
}

export default function Trash() {
  const { setSelectedTodoId } = useTodoStore();
  const { restoreTodo, permanentlyDeleteTodo } = useTodoActions();
  const { data: deletedItems } = useQuery<TodoItem[]>({
    queryKey: ["todos", "trash"],
    queryFn: async () => {
      const response = await api.get("/todoitems/deleted");
      return response.data;
    },
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Trash</h1>
        <p className="mt-2 text-muted-foreground">
          Recover or permanently delete items
        </p>
      </header>

      {deletedItems?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-card rounded-3xl border border-dashed border-border">
          <Trash2 size={48} className="text-muted-foreground mb-4 opacity-20" />
          <p className="text-xl font-medium text-muted-foreground">
            Trash is empty
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {deletedItems?.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedTodoId(item.id)}
              className="flex items-center p-6 bg-card rounded-2xl border border-border group cursor-pointer hover:border-primary/50 transition-colors"
            >
              <div className="flex-1">
                <h3 className="font-bold text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    restoreTodo(item.id);
                  }}
                  className="p-3 rounded-xl hover:bg-secondary text-primary transition-all flex items-center"
                >
                  <RotateCcw size={20} className="mr-2" />
                  <span className="text-sm font-bold">Restore</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      confirm(
                        "Are you sure you want to permanently delete this item?",
                      )
                    ) {
                      permanentlyDeleteTodo(item.id);
                    }
                  }}
                  className="p-3 rounded-xl hover:bg-destructive/10 text-destructive transition-all flex items-center"
                >
                  <AlertTriangle size={20} className="mr-2" />
                  <span className="text-sm font-bold">Destroy</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
