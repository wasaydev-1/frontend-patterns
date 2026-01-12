'use client';

// SPA Architecture + State Management Pattern + PWA
// Client-side rendered page with React Query for server state
// Supports offline mode with cached tasks
import { useState, useMemo } from 'react';
import { Button, Card, TaskItem, Modal, Input, type Task } from '@/components';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '@/hooks/useTasks';
import { useOffline } from '@/hooks/useOffline';

export default function TasksPage() {
  // UI State: Local component state for UI interactions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');

  // PWA: Offline detection
  const isOffline = useOffline();

  // Server State: React Query for API data
  // React Query will use cached data when offline
  const { data: tasks = [], isLoading, error } = useTasks({
    // Use cached data when offline
    enabled: true, // Always enabled, React Query will use cache when offline
  });
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  // Filter tasks based on selected filter
  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active':
        return tasks.filter((task) => !task.completed);
      case 'completed':
        return tasks.filter((task) => task.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  const handleToggleComplete = (id: string) => {
    // Don't allow updates when offline
    if (isOffline) {
      alert('Cannot update tasks while offline. Please connect to the internet.');
      return;
    }
    
    const task = tasks.find((t) => t.id === id);
    if (task) {
      updateTaskMutation.mutate({
        ...task,
        completed: !task.completed,
      });
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setNewTaskTitle(task.title);
    setNewTaskDescription(task.description || '');
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    // Don't allow deletes when offline
    if (isOffline) {
      alert('Cannot delete tasks while offline. Please connect to the internet.');
      return;
    }
    
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(id);
    }
  };

  const handleSaveTask = () => {
    if (!newTaskTitle.trim()) return;

    // Don't allow mutations when offline
    if (isOffline) {
      alert('Cannot create or update tasks while offline. Please connect to the internet.');
      return;
    }

    if (editingTask) {
      // Update existing task
      updateTaskMutation.mutate(
        {
          ...editingTask,
          title: newTaskTitle,
          description: newTaskDescription,
        },
        {
          onSuccess: () => {
            setIsModalOpen(false);
            setEditingTask(null);
            setNewTaskTitle('');
            setNewTaskDescription('');
          },
        }
      );
    } else {
      // Create new task
      createTaskMutation.mutate(
        {
          title: newTaskTitle,
          description: newTaskDescription,
          completed: false,
          priority: 'medium',
        },
        {
          onSuccess: () => {
            setIsModalOpen(false);
            setNewTaskTitle('');
            setNewTaskDescription('');
          },
        }
      );
    }
  };

  const handleCreateNew = () => {
    setEditingTask(null);
    setNewTaskTitle('');
    setNewTaskDescription('');
    setIsModalOpen(true);
  };

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const isMutating = createTaskMutation.isPending || updateTaskMutation.isPending || deleteTaskMutation.isPending;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Tasks
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your tasks and stay organized
            </p>
          </div>
          <Button onClick={handleCreateNew} disabled={isMutating}>
            + New Task
          </Button>
        </div>

        {/* Stats and Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Active: </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {activeTasksCount}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">
                Completed:{' '}
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {completedTasksCount}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant={filter === 'all' ? 'primary' : 'ghost'}
              onClick={() => setFilter('all')}
              disabled={isMutating}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={filter === 'active' ? 'primary' : 'ghost'}
              onClick={() => setFilter('active')}
              disabled={isMutating}
            >
              Active
            </Button>
            <Button
              size="sm"
              variant={filter === 'completed' ? 'primary' : 'ghost'}
              onClick={() => setFilter('completed')}
              disabled={isMutating}
            >
              Completed
            </Button>
          </div>
        </div>

        {/* Tasks List */}
        <Card variant="elevated">
          {isLoading && !isOffline ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-500 dark:text-gray-400">
                Loading tasks...
              </p>
            </div>
          ) : error && !isOffline ? (
            <div className="text-center py-12">
              <p className="text-red-600 dark:text-red-400 mb-4">
                Error loading tasks. {isOffline ? 'You are offline.' : 'Please try again.'}
              </p>
              {!isOffline && (
                <Button onClick={() => window.location.reload()}>Retry</Button>
              )}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {filter === 'all'
                  ? 'No tasks yet. Create your first task!'
                  : filter === 'active'
                  ? 'No active tasks. Great job!'
                  : 'No completed tasks yet.'}
              </p>
              {filter === 'all' && (
                <Button onClick={handleCreateNew} disabled={isMutating}>
                  Create Task
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </Card>

        {/* Create/Edit Task Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            if (!isMutating) {
              setIsModalOpen(false);
              setEditingTask(null);
              setNewTaskTitle('');
              setNewTaskDescription('');
            }
          }}
          title={editingTask ? 'Edit Task' : 'Create New Task'}
          size="md"
          footer={
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingTask(null);
                  setNewTaskTitle('');
                  setNewTaskDescription('');
                }}
                disabled={isMutating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveTask}
                disabled={!newTaskTitle.trim() || isMutating}
                isLoading={isMutating}
              >
                {editingTask ? 'Save Changes' : 'Create Task'}
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              label="Task Title"
              placeholder="Enter task title..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              required
              disabled={isMutating}
            />
            <Input
              label="Description"
              placeholder="Enter task description (optional)..."
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              disabled={isMutating}
            />
          </div>
        </Modal>
      </div>
    </div>
  );
}
