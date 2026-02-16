import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem } from "../types";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";
import { useTodoStore } from "../stores/todoStore";

export function meta() {
  return [{ title: "NetToDo | Calendar" }];
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { setSelectedTodoId } = useTodoStore();

  const { data: groupedItems } = useQuery<
    { date: string; items: TodoItem[] }[]
  >({
    queryKey: ["todos", "calendar"],
    queryFn: async () => {
      const response = await api.get("/todoitems/grouped-by-day");
      return response.data;
    },
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const prevMonth = () =>
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
  const nextMonth = () =>
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Calendar</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your deadlines and upcoming tasks
          </p>
        </div>
        <div className="flex items-center space-x-4 bg-card p-2 rounded-2xl border border-border">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-secondary rounded-xl transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="font-bold text-lg min-w-[140px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-secondary rounded-xl transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="text-center text-xs font-bold text-muted-foreground uppercase py-2"
          >
            {day}
          </div>
        ))}

        {Array.from({ length: monthStart.getDay() }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="h-32 rounded-2xl bg-secondary/20"
          />
        ))}

        {days.map((day) => {
          const dayStr = format(day, "yyyy-MM-dd");
          // Match by comparing year-month-day only
          const dayItems =
            groupedItems?.find(
              (g) => format(new Date(g.date), "yyyy-MM-dd") === dayStr,
            )?.items || [];

          return (
            <div
              key={dayStr}
              className={cn(
                "h-32 p-3 rounded-2xl border transition-all flex flex-col space-y-1 overflow-hidden",
                isToday(day)
                  ? "border-primary bg-primary/5 shadow-inner"
                  : "border-border bg-card hover:border-primary/30",
              )}
            >
              <span
                className={cn(
                  "text-sm font-bold",
                  isToday(day) ? "text-primary" : "text-muted-foreground",
                )}
              >
                {format(day, "d")}
              </span>

              <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pr-1 text-[10px]">
                {dayItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedTodoId(item.id)}
                    className={cn(
                      "p-1 px-1.5 rounded flex items-center transition-all truncate cursor-pointer hover:ring-1 hover:ring-primary/30",
                      item.isCompleted
                        ? "bg-green-500/10 text-green-600 line-through decoration-green-600/50"
                        : "bg-indigo-500/10 text-indigo-600 font-medium",
                    )}
                  >
                    {item.isCompleted && (
                      <CheckCircle2 size={8} className="mr-1" />
                    )}
                    <span className="truncate">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
