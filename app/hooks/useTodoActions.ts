import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem } from "../types";

export function useTodoActions() {
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const response = await api.put(`/todoitems/${id}`, updates);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({
      id,
      isCompleted,
    }: {
      id: number;
      isCompleted: boolean;
    }) => {
      await api.patch(`/todoitems/${id}/complete`, isCompleted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/todoitems/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "trash"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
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
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ id, file }: { id: number; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post(
        `/todoitems/${id}/attachments`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.post(`/todoitems/${id}/restore`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "trash"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const permanentDeleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/todoitems/${id}/permanent`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "trash"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (
      items: { id: number; position: number; parentId?: number }[],
    ) => {
      await api.post("/todoitems/reorder", items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const deleteAttachmentMutation = useMutation({
    mutationFn: async ({
      id,
      attachmentId,
    }: {
      id: number;
      attachmentId: number;
    }) => {
      await api.delete(`/todoitems/attachments/${attachmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      queryClient.invalidateQueries({ queryKey: ["todos", "detail"] });
    },
  });

  return {
    createTodo: createMutation.mutate,
    updateTodo: updateMutation.mutate,
    toggleTodo: toggleMutation.mutate,
    deleteTodo: deleteMutation.mutate,
    restoreTodo: restoreMutation.mutate,
    permanentlyDeleteTodo: permanentDeleteMutation.mutate,
    reorderTodos: reorderMutation.mutate,
    uploadAttachment: uploadMutation.mutate,
    deleteAttachment: deleteAttachmentMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isUploading: uploadMutation.isPending,
  };
}
