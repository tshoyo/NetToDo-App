import { useState, useRef, useEffect } from "react";
import { useTodoStore } from "../stores/todoStore";
import { useTodoActions } from "../hooks/useTodoActions";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { TodoItem } from "../types";
import {
  X,
  Edit3,
  Save,
  CalendarDays,
  Paperclip,
  Upload,
  Eye,
  ExternalLink,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { cn } from "../lib/utils";

export default function TaskDetailsSidebar() {
  const { selectedTodoId, isSidebarOpen, closeSidebar, setSelectedTodoId } =
    useTodoStore();
  const {
    createTodo,
    updateTodo,
    uploadAttachment,
    toggleTodo,
    deleteTodo,
    restoreTodo,
    permanentlyDeleteTodo,
    isCreating,
    deleteAttachment,
  } = useTodoActions();

  // Fetch the latest todo data whenever the ID changes
  const { data: selectedTodo, isLoading } = useQuery<TodoItem>({
    queryKey: ["todos", "detail", selectedTodoId],
    queryFn: async () => {
      if (!selectedTodoId) return null;
      const response = await api.get(`/todoitems/${selectedTodoId}`);
      return response.data;
    },
    enabled: !!selectedTodoId,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editDesc, setEditDesc] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [isChangingDate, setIsChangingDate] = useState(false);
  const [tempDate, setTempDate] = useState("");
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync internal state when the fetched todo changes
  useEffect(() => {
    if (selectedTodo) {
      setEditDesc(selectedTodo.description || "");
      setEditTitle(selectedTodo.title);
      setTempDate(
        selectedTodo.dueDate
          ? format(new Date(selectedTodo.dueDate), "yyyy-MM-dd")
          : "",
      );
      setIsEditing(false);
      setIsEditingTitle(false);
      setIsChangingDate(false);
      setNewSubtaskTitle("");
    }
  }, [selectedTodo]);

  if (!selectedTodoId) return null;

  if (isLoading) {
    return (
      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-[450px] bg-card border-l border-border shadow-2xl z-[70] transition-transform duration-500 flex flex-col items-center justify-center space-y-4",
          isSidebarOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-sm text-muted-foreground">Loading details...</p>
      </aside>
    );
  }

  if (!selectedTodo) return null;

  const handleSaveDescription = () => {
    updateTodo({ id: selectedTodo.id, updates: { description: editDesc } });
    setIsEditing(false);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle !== selectedTodo.title) {
      updateTodo({ id: selectedTodo.id, updates: { title: editTitle } });
    }
    setIsEditingTitle(false);
  };

  const handleSaveDate = () => {
    if (tempDate) {
      updateTodo({ id: selectedTodo.id, updates: { dueDate: tempDate } });
    } else {
      updateTodo({ id: selectedTodo.id, updates: { clearDueDate: true } });
    }
    setIsChangingDate(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadAttachment({ id: selectedTodo.id, file });
    }
  };

  const handleToggle = () => {
    toggleTodo({ id: selectedTodo.id, isCompleted: !selectedTodo.isCompleted });
  };

  const handleRestore = () => {
    restoreTodo(selectedTodo.id);
    closeSidebar();
  };

  const handleDelete = () => {
    if (selectedTodo.isDeleted) {
      if (confirm("Are you sure you want to PERMANENTLY delete this task?")) {
        permanentlyDeleteTodo(selectedTodo.id);
        closeSidebar();
      }
    } else {
      if (confirm("Are you sure you want to delete this task?")) {
        deleteTodo(selectedTodo.id);
        closeSidebar();
      }
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    createTodo({
      title: newSubtaskTitle,
      listId: selectedTodo.listId,
      parentId: selectedTodo.id,
    });
    setNewSubtaskTitle("");
  };

  const isImage = (fileName: string) =>
    /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
  const getAttachmentUrl = (fileName: string) =>
    `http://localhost:5226/uploads/${fileName}`;

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity duration-300",
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
        onClick={closeSidebar}
      />

      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-[450px] bg-card border-l border-border shadow-2xl z-[70] transition-transform duration-500 ease-out flex flex-col",
          isSidebarOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {selectedTodo.parentId && (
              <button
                onClick={() => setSelectedTodoId(selectedTodo.parentId!)}
                className="p-2 text-muted-foreground hover:bg-secondary rounded-xl transition-all"
                title="Back to parent task"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <button
              onClick={handleToggle}
              className={cn(
                "transition-colors",
                selectedTodo.isCompleted
                  ? "text-green-500"
                  : "text-muted-foreground hover:text-primary",
              )}
            >
              {selectedTodo.isCompleted ? (
                <CheckCircle2 size={24} />
              ) : (
                <Circle size={24} />
              )}
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {selectedTodo.isDeleted && (
              <>
                <span className="px-2 py-1 bg-destructive/10 text-destructive text-[10px] font-bold uppercase tracking-wider rounded-md mr-1">
                  In Trash
                </span>
                <button
                  onClick={handleRestore}
                  className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"
                  title="Restore task"
                >
                  <RotateCcw size={20} />
                </button>
              </>
            )}
            <button
              onClick={handleDelete}
              className={cn(
                "p-2 rounded-xl transition-all",
                selectedTodo.isDeleted
                  ? "text-destructive hover:bg-destructive/20"
                  : "text-muted-foreground hover:text-destructive hover:bg-destructive/10",
              )}
              title={
                selectedTodo.isDeleted ? "Permanently delete" : "Delete task"
              }
            >
              <Trash2 size={20} />
            </button>
            <button
              onClick={closeSidebar}
              className="p-2 text-muted-foreground hover:bg-secondary rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <section className="space-y-4">
            {isEditingTitle ? (
              <div className="flex items-center space-x-2">
                <input
                  autoFocus
                  className="text-2xl font-bold tracking-tight bg-transparent border-b-2 border-primary outline-none w-full"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle();
                    if (e.key === "Escape") setIsEditingTitle(false);
                  }}
                  onBlur={handleSaveTitle}
                />
              </div>
            ) : (
              <div className="flex items-center group/title">
                <h2
                  className={cn(
                    "text-2xl font-bold tracking-tight cursor-pointer",
                    selectedTodo.isCompleted &&
                      "line-through text-muted-foreground",
                  )}
                  onClick={() => setIsEditingTitle(true)}
                >
                  {selectedTodo.title}
                </h2>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="ml-2 p-1 text-muted-foreground opacity-0 group-hover/title:opacity-100 transition-opacity hover:text-primary"
                >
                  <Edit3 size={16} />
                </button>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
                  <Edit3 size={12} className="mr-2" />
                  Description
                </h4>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    {selectedTodo.description ? "Edit" : "Add Description"}
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    autoFocus
                    className="w-full bg-secondary/30 border border-border rounded-xl p-4 text-sm min-h-[200px] outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Write some details... (Markdown supported)"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 text-xs font-bold rounded-lg hover:bg-secondary transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveDescription}
                      className="px-4 py-2 text-xs font-bold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="min-h-[100px] p-2 bg-secondary/10 rounded-xl">
                  {selectedTodo.description ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>{selectedTodo.description}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      No description provided.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
              <CalendarDays size={12} className="mr-2" />
              Due Date
            </h4>

            {isChangingDate ? (
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  autoFocus
                  className="bg-secondary/30 border border-border rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  value={tempDate}
                  onChange={(e) => setTempDate(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveDate();
                    if (e.key === "Escape") setIsChangingDate(false);
                  }}
                />
                <button
                  onClick={handleSaveDate}
                  className="p-2 bg-primary text-primary-foreground rounded-xl"
                >
                  <Save size={18} />
                </button>
                <button
                  onClick={() => setIsChangingDate(false)}
                  className="p-2 bg-secondary rounded-xl"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsChangingDate(true)}
                className={cn(
                  "flex items-center px-4 py-3 bg-secondary/20 border border-border rounded-2xl text-sm font-bold transition-all hover:bg-secondary/40",
                  selectedTodo.dueDate
                    ? "text-primary border-primary/20"
                    : "text-muted-foreground",
                )}
              >
                <CalendarDays size={16} className="mr-3" />
                {selectedTodo.dueDate
                  ? format(new Date(selectedTodo.dueDate), "EEEE, d MMMM yyyy")
                  : "No due date set"}
              </button>
            )}
          </section>

          <section className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
              <Plus size={12} className="mr-2" />
              Subtasks
            </h4>

            <div className="space-y-2">
              {selectedTodo.children &&
                selectedTodo.children.filter((c) => !c.isDeleted).length >
                  0 && (
                  <div className="space-y-2 mb-4">
                    {selectedTodo.children
                      .filter((c) => !c.isDeleted)
                      .map((child) => (
                        <div
                          key={child.id}
                          className="flex items-center p-3 bg-secondary/10 border border-border rounded-xl group hover:border-primary/30 transition-all font-medium text-sm"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTodo({
                                id: child.id,
                                isCompleted: !child.isCompleted,
                              });
                            }}
                            className={cn(
                              "mr-3 transition-colors",
                              child.isCompleted
                                ? "text-green-500"
                                : "text-muted-foreground hover:text-primary",
                            )}
                          >
                            {child.isCompleted ? (
                              <CheckCircle2 size={16} />
                            ) : (
                              <Circle size={16} />
                            )}
                          </button>
                          <span
                            onClick={() => setSelectedTodoId(child.id)}
                            className={cn(
                              "truncate flex-1 cursor-pointer",
                              child.isCompleted &&
                                "line-through text-muted-foreground",
                            )}
                          >
                            {child.title}
                          </span>
                        </div>
                      ))}
                  </div>
                )}

              <form onSubmit={handleAddSubtask} className="relative">
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  className="w-full bg-secondary/20 border border-border rounded-xl pl-4 pr-12 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!newSubtaskTitle.trim() || isCreating}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50"
                >
                  <Plus size={16} />
                </button>
              </form>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
                <Paperclip size={12} className="mr-2" />
                Attachments
              </h4>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all"
              >
                <Upload size={18} />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {selectedTodo.attachments && selectedTodo.attachments.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {selectedTodo.attachments.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center p-3 bg-secondary/10 border border-border rounded-2xl group cursor-pointer hover:border-primary/30 transition-all"
                    onClick={() => {
                      const url = getAttachmentUrl(file.fileName);
                      if (isImage(file.fileName)) setPreviewImage(url);
                      else window.open(url, "_blank");
                    }}
                  >
                    <div className="w-10 h-10 bg-card rounded-xl flex items-center justify-center mr-3 border border-border group-hover:border-primary/20">
                      <Paperclip
                        size={18}
                        className="text-muted-foreground group-hover:text-primary transition-colors"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">
                        {file.fileName}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">
                        {isImage(file.fileName) ? "Image" : "File"}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm("Delete this attachment?")) {
                            deleteAttachment({
                              id: selectedTodo.id,
                              attachmentId: file.id,
                            });
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                      <ExternalLink
                        size={16}
                        className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-10 bg-secondary/5 rounded-3xl border-2 border-dashed border-border/50">
                <Paperclip
                  size={32}
                  className="text-muted-foreground/20 mb-3"
                />
                <p className="text-sm text-muted-foreground font-medium">
                  No attachments yet
                </p>
              </div>
            )}
          </section>
        </div>
      </aside>

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-8 animate-in fade-in duration-300"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-full max-h-full rounded-2xl shadow-2xl"
          />
          <button className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white backdrop-blur-md">
            <X size={24} />
          </button>
        </div>
      )}
    </>
  );
}
