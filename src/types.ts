export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  status: 'todo' | 'done';
  glyph: string;
  createdAt: string;
}

export type NewTask = Omit<Task, 'id' | 'createdAt'>;
