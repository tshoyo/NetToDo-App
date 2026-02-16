import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoList } from "../types";

export function useLists() {
  const queryClient = useQueryClient();

  const listsQuery = useQuery<TodoList[]>({
    queryKey: ["lists", "all"],
    queryFn: async () => {
      const response = await api.get("/todolists");
      return response.data;
    },
  });

  const createListMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post("/todolists", { name });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lists", "all"] });
    },
  });

  const updateListMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const response = await api.put(`/todolists/${id}`, { name });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lists", "all"] });
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/todolists/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lists", "all"] });
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  return {
    lists: listsQuery.data || [],
    isLoading: listsQuery.isLoading,
    createList: createListMutation.mutateAsync,
    deleteList: deleteListMutation.mutateAsync,
    renameList: updateListMutation.mutateAsync,
  };
}
