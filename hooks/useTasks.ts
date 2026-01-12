// State Management Pattern: React Query hooks for tasks
// Handles server state (API data) with caching and mutations
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Task } from '@/components';

const API_BASE = '/api/tasks';

// Fetch all tasks
async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(API_BASE);
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  return response.json();
}

// Create a new task
async function createTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  if (!response.ok) {
    throw new Error('Failed to create task');
  }
  return response.json();
}

// Update a task
async function updateTask(task: Task): Promise<Task> {
  const response = await fetch(`${API_BASE}/${task.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  if (!response.ok) {
    throw new Error('Failed to update task');
  }
  return response.json();
}

// Delete a task
async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete task');
  }
}

// React Query hook to fetch tasks
export function useTasks(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: fetchTasks,
    enabled: options?.enabled !== false,
    // Use cached data when offline
    staleTime: Infinity, // Keep data fresh longer for offline use
    gcTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  });
}

// React Query hook to create a task
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      // Invalidate and refetch tasks after creating
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// React Query hook to update a task
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      // Invalidate and refetch tasks after updating
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// React Query hook to delete a task
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      // Invalidate and refetch tasks after deleting
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
