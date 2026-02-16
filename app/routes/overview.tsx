import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem } from "../types";
import { format } from "date-fns";
import {
  CheckCircle2,
  Circle,
  Clock,
  ListChecks,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useTodoStore } from "../stores/todoStore";

export function meta() {
  return [{ title: "NetToDo | Overview" }];
}

export default function Overview() {
  const { setSelectedTodoId } = useTodoStore();
  const { data: recentItems, isLoading } = useQuery<TodoItem[]>({
    queryKey: ["todos", "recent"],
    queryFn: async () => {
      const response = await api.get("/todoitems/recent");
      return response.data;
    },
  });

  const stats = [
    {
      label: "Total Tasks",
      value: recentItems?.length || 0,
      icon: ListChecks,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Completed",
      value: recentItems?.filter((i) => i.isCompleted).length || 0,
      icon: CheckCircle2,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      label: "Pending",
      value: recentItems?.filter((i) => !i.isCompleted).length || 0,
      icon: Clock,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      label: "Upcoming",
      value:
        recentItems?.filter((i) => i.dueDate && !i.isCompleted).length || 0,
      icon: CalendarIcon,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Welcome back! Here's what's happening today.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
          >
            <div
              className={`h-12 w-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4 text-2xl`}
            >
              <stat.icon size={24} />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Recent Tasks</h2>
        <div className="grid gap-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-20 bg-muted animate-pulse rounded-2xl border border-border"
              />
            ))
          ) : recentItems?.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <p className="text-muted-foreground">
                No tasks found. Start by creating a list!
              </p>
            </div>
          ) : (
            recentItems?.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedTodoId(item.id)}
                className="flex items-center p-4 bg-card rounded-2xl border border-border hover:border-primary/50 transition-colors group cursor-pointer"
              >
                <div className="mr-4 text-muted-foreground group-hover:text-primary transition-colors">
                  {item.isCompleted ? (
                    <CheckCircle2 className="text-green-500" />
                  ) : (
                    <Circle />
                  )}
                </div>
                <div className="flex-1">
                  <h3
                    className={
                      item.isCompleted
                        ? "line-through text-muted-foreground"
                        : "font-medium"
                    }
                  >
                    {item.title}
                  </h3>
                  {item.dueDate && (
                    <p className="text-xs text-muted-foreground flex items-center mt-1">
                      <Clock size={12} className="mr-1" />
                      {format(new Date(item.dueDate), "MMM d, yyyy")}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
