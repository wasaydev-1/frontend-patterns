// Server-Side Rendering (SSR): Landing page
// This page is rendered on the server for fast initial load and SEO
import Link from 'next/link';
import { Button, Card } from '@/components';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Personal Productivity Hub
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Organize your tasks, track your habits, and boost your productivity
            with our comprehensive productivity management system.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg" variant="primary">
                Go to Dashboard
              </Button>
            </Link>
            <Link href="/tasks">
              <Button size="lg" variant="outline">
                View Tasks
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card
            title="Task Management"
            subtitle="Organize and prioritize your tasks"
            variant="elevated"
          >
            <p className="text-gray-600 dark:text-gray-400">
              Create, edit, and complete tasks with priority levels and due dates.
              Stay on top of your work with our intuitive task management system.
            </p>
          </Card>

          <Card
            title="Habit Tracking"
            subtitle="Build and maintain good habits"
            variant="elevated"
          >
            <p className="text-gray-600 dark:text-gray-400">
              Track your daily habits and build consistency. Monitor your
              progress and celebrate your streaks.
            </p>
          </Card>

          <Card
            title="Dashboard Analytics"
            subtitle="Visualize your productivity"
            variant="elevated"
          >
            <p className="text-gray-600 dark:text-gray-400">
              Get insights into your productivity patterns with comprehensive
              analytics and visualizations.
            </p>
          </Card>
        </div>

        {/* Features Info */}
        <Card
          title="Why Choose Productivity Hub"
          subtitle="Everything you need to stay organized"
          variant="outlined"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                ✅ Simple & Fast
              </h4>
              <p className="text-gray-600 dark:text-gray-400">
                Clean interface that gets you organized quickly
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                ✅ Works Everywhere
              </h4>
              <p className="text-gray-600 dark:text-gray-400">
                Access your tasks from any device, anytime
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                ✅ Works Offline
              </h4>
              <p className="text-gray-600 dark:text-gray-400">
                View and manage your tasks even without internet
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                ✅ Install as App
              </h4>
              <p className="text-gray-600 dark:text-gray-400">
                Install on your phone or computer for quick access
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
