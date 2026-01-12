// Server-Side Rendering (SSR): Dashboard page
// This page is rendered on the server with initial data, then hydrated on the client
import { DashboardClient } from './DashboardClient';
import { getServerTasks, calculateDashboardStats } from '@/lib/server/tasks';
import type { Task } from '@/components';

export default async function DashboardPage() {
  // Server-side data fetching - runs on the server before rendering
  // Handle errors gracefully - if DB fails, return empty data (client will fetch)
  let tasks: Task[] = [];
  let stats = {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    completionRate: 0,
    habitsTracked: 0,
    currentStreak: 0,
  };

  try {
    tasks = await getServerTasks();
    stats = calculateDashboardStats(tasks);
  } catch (error) {
    // In development, if DB connection fails, let client fetch data instead
    console.error('Failed to fetch server tasks:', error);
    // Return empty data - client component will use React Query to fetch
  }

  // Pass initial data to client component for hydration
  // Client component can then use React Query for updates
  return <DashboardClient initialTasks={tasks} initialStats={stats} />;
}
