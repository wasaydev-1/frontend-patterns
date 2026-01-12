'use client';

// Client component for interactive parts of the dashboard
// Receives initial SSR data and can update via React Query
import { Card, TaskProgressGraph } from '@/components';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/components';

interface DashboardClientProps {
  initialTasks: Task[];
  initialStats: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    completionRate: number;
    habitsTracked: number;
    currentStreak: number;
  };
}

export function DashboardClient({ initialTasks, initialStats }: DashboardClientProps) {
  // Use React Query for client-side updates (with SSR initial data)
  const { data: tasks = initialTasks, isLoading } = useTasks();

  // Calculate stats from current tasks (updates when tasks change)
  const stats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.completed).length,
    pendingTasks: tasks.filter((t) => !t.completed).length,
    completionRate: tasks.length > 0
      ? Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100)
      : 0,
    habitsTracked: initialStats.habitsTracked,
    currentStreak: initialStats.currentStreak,
  };

  // Get recent activity
  const recentActivity = tasks
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Overview of your productivity metrics
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card variant="elevated">
            <div className="text-center">
              {isLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {stats.totalTasks}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Total Tasks
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card variant="elevated">
            <div className="text-center">
              {isLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                    {stats.completedTasks}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Completed
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card variant="elevated">
            <div className="text-center">
              {isLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                    {stats.pendingTasks}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Pending
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card variant="elevated">
            <div className="text-center">
              {isLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {stats.completionRate}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Completion Rate
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Progress Card */}
          <Card
            title="Task Progress"
            subtitle="Your completion rate"
            variant="elevated"
          >
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      Overall Progress
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {stats.completionRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${stats.completionRate}%` }}
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Completed Tasks
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {stats.completedTasks} / {stats.totalTasks}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Habits Card */}
          <Card
            title="Habit Tracking"
            subtitle="Your daily habits"
            variant="elevated"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Habits Tracked
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {stats.habitsTracked} active habits
                  </div>
                </div>
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {stats.currentStreak}
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Current streak: {stats.currentStreak} days
              </div>
            </div>
          </Card>

          {/* Task Analytics Graph - Memoized component that only re-renders when tasks change */}
          <Card
            title="Task Analytics"
            subtitle="Visual breakdown of your tasks"
            variant="elevated"
          >
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Completion Status
                </h4>
                <TaskProgressGraph
                  tasks={tasks}
                  isLoading={isLoading}
                  type="pie"
                  height={220}
                />
              </div>
            </div>
          </Card>

          {/* Task Priority Graph - Memoized component */}
          <Card
            title="Task Priority Distribution"
            subtitle="Tasks by priority level"
            variant="elevated"
          >
            <div className="space-y-6">
              <TaskProgressGraph
                tasks={tasks}
                isLoading={isLoading}
                type="priority-pie"
                height={220}
              />
            </div>
          </Card>

          {/* Recent Activity */}
          <Card
            title="Recent Activity"
            subtitle="Your latest actions"
            variant="elevated"
            className="lg:col-span-2"
          >
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        task.completed
                          ? 'bg-green-500'
                          : 'bg-blue-500'
                      }`}
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {task.completed
                          ? `Completed task: "${task.title}"`
                          : `Created task: "${task.title}"`}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(task.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No recent activity
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
