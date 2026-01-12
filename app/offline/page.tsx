// Offline fallback page
// Shown when user is offline and page is not cached
import Link from 'next/link';
import { Card, Button } from '@/components';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <Card
        title="You're Offline"
        subtitle="No internet connection"
        variant="elevated"
        className="max-w-md w-full"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            It looks like you're not connected to the internet. Some features
            may be limited, but you can still view your cached tasks.
          </p>
          <div className="flex flex-col gap-2">
            <Link href="/tasks">
              <Button variant="primary" className="w-full">
                View Cached Tasks
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                View Dashboard
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="w-full">
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
