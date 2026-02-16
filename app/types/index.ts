export interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface TodoList {
  id: number;
  name: string;
  userId: number;
  isDeleted: boolean;
}

export interface Attachment {
  id: number;
  fileName: string;
  filePath: string;
  todoItemId: number;
}

export interface TodoItem {
  id: number;
  title: string;
  description?: string;
  isCompleted: boolean;
  dueDate?: string;
  listId: number;
  parentId?: number;
  isDeleted: boolean;
  position: number;
  attachments?: Attachment[];
  children?: TodoItem[];
}
