// Serverless Architecture: PostgreSQL database operations for tasks
// Replaces in-memory storage with persistent database storage
import { query } from './connection';
import type { Task } from '@/components';

/**
 * Get all tasks from database
 */
export async function getTasks(): Promise<Task[]> {
  const result = await query(
    'SELECT id, title, description, completed, priority, due_date as "dueDate", created_at as "createdAt" FROM tasks ORDER BY created_at DESC'
  );
  return result.rows.map(row => ({
    id: row.id,
    title: row.title,
    description: row.description || '',
    completed: row.completed,
    priority: row.priority || 'medium',
    dueDate: row.dueDate ? new Date(row.dueDate).toISOString() : undefined,
    createdAt: new Date(row.createdAt).toISOString(),
  }));
}

/**
 * Get a single task by ID
 */
export async function getTaskById(id: string): Promise<Task | null> {
  const result = await query(
    'SELECT id, title, description, completed, priority, due_date as "dueDate", created_at as "createdAt" FROM tasks WHERE id = $1',
    [id]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const row = result.rows[0];
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    completed: row.completed,
    priority: row.priority || 'medium',
    dueDate: row.dueDate ? new Date(row.dueDate).toISOString() : undefined,
    createdAt: new Date(row.createdAt).toISOString(),
  };
}

/**
 * Create a new task in database
 */
export async function createTask(task: Omit<Task, 'createdAt'>): Promise<Task> {
  const result = await query(
    `INSERT INTO tasks (id, title, description, completed, priority, due_date, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, title, description, completed, priority, due_date as "dueDate", created_at as "createdAt"`,
    [
      task.id,
      task.title,
      task.description || null,
      task.completed,
      task.priority || 'medium',
      task.dueDate ? new Date(task.dueDate) : null,
      new Date().toISOString(),
    ]
  );
  
  const row = result.rows[0];
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    completed: row.completed,
    priority: row.priority || 'medium',
    dueDate: row.dueDate ? new Date(row.dueDate).toISOString() : undefined,
    createdAt: new Date(row.createdAt).toISOString(),
  };
}

/**
 * Update a task in database
 */
export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  // Build dynamic update query
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  if (updates.title !== undefined) {
    fields.push(`title = $${paramIndex++}`);
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${paramIndex++}`);
    values.push(updates.description || null);
  }
  if (updates.completed !== undefined) {
    fields.push(`completed = $${paramIndex++}`);
    values.push(updates.completed);
  }
  if (updates.priority !== undefined) {
    fields.push(`priority = $${paramIndex++}`);
    values.push(updates.priority);
  }
  if (updates.dueDate !== undefined) {
    fields.push(`due_date = $${paramIndex++}`);
    values.push(updates.dueDate ? new Date(updates.dueDate) : null);
  }
  
  if (fields.length === 0) {
    // No updates, just return the existing task
    return getTaskById(id);
  }
  
  values.push(id);
  const setClause = fields.join(', ');
  
  const result = await query(
    `UPDATE tasks SET ${setClause} WHERE id = $${paramIndex}
     RETURNING id, title, description, completed, priority, due_date as "dueDate", created_at as "createdAt"`,
    values
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const row = result.rows[0];
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    completed: row.completed,
    priority: row.priority || 'medium',
    dueDate: row.dueDate ? new Date(row.dueDate).toISOString() : undefined,
    createdAt: new Date(row.createdAt).toISOString(),
  };
}

/**
 * Delete a task from database
 */
export async function deleteTask(id: string): Promise<boolean> {
  const result = await query('DELETE FROM tasks WHERE id = $1', [id]);
  return result.rowCount !== null && result.rowCount > 0;
}
