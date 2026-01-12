// Server-Side Rendering: Server-side data fetching utilities
// These functions run on the server and can be used in Server Components
// Uses PostgreSQL database for data fetching
import { getTasks } from '@/lib/tasksStorage';
import type { Task } from '@/components';

/**
 * Fetch all tasks on the server from PostgreSQL database
 * Used for SSR in Server Components
 */
export async function getServerTasks(): Promise<Task[]> {
  // Fetch from PostgreSQL database
  return getTasks();
}

/**
 * Calculate dashboard statistics from tasks
 */
export function calculateDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 
    ? Math.round((completedTasks / totalTasks) * 100) 
    : 0;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    completionRate,
    habitsTracked: 5, // Placeholder - would come from habits API
    currentStreak: 7, // Placeholder - would come from habits API
  };
}

/**
 * Get recent activity from tasks
 */
export function getRecentActivity(tasks: Task[], limit: number = 3) {
  return tasks
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}
