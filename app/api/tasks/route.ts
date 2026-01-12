// Serverless Architecture: API route for tasks
// Serverless function that uses PostgreSQL database
import { NextResponse } from 'next/server';
import type { Task } from '@/components';
import { getTasks, addTask } from '@/lib/tasksStorage';

// GET - Fetch all tasks from database
export async function GET() {
  try {
    const tasks = await getTasks();
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Failed to fetch tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST - Create a new task in database
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, priority, dueDate } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description: description || '',
      completed: false,
      priority: priority || 'medium',
      dueDate: dueDate || undefined,
      createdAt: new Date().toISOString(),
    };

    await addTask(newTask);
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    console.error('Failed to create task:', error);
    return NextResponse.json(
      { error: 'Failed to create task', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
