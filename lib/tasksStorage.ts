// Serverless Architecture: Database-backed task storage
// Uses PostgreSQL for persistent storage
// This file provides a compatibility layer that uses the database
import * as dbTasks from './db/tasks';
import type { Task } from '@/components';

/**
 * Get all tasks from database
 */
export async function getTasks(): Promise<Task[]> {
  return dbTasks.getTasks();
}

/**
 * Get a single task by ID
 */
export async function getTaskById(id: string): Promise<Task | undefined> {
  const task = await dbTasks.getTaskById(id);
  return task || undefined;
}

/**
 * Add a new task to database
 */
export async function addTask(task: Task): Promise<void> {
  await dbTasks.createTask(task);
}

/**
 * Update a task in database
 */
export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  return dbTasks.updateTask(id, updates);
}

/**
 * Delete a task from database
 */
export async function deleteTask(id: string): Promise<boolean> {
  return dbTasks.deleteTask(id);
}

/**
 * Set tasks (for migration/initialization purposes)
 * Note: This is not recommended for production use
 */
export async function setTasks(newTasks: Task[]): Promise<void> {
  // This would require clearing all tasks and inserting new ones
  // For now, we'll skip this as it's not a standard operation
  console.warn('setTasks is not implemented for database storage');
}
