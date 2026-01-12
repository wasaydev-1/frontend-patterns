-- Serverless Architecture: PostgreSQL database schema
-- Run this SQL to create the tasks table

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high')),
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();



INSERT INTO tasks (id, title, description, completed, priority, due_date, created_at)
VALUES
  ('1', 'Morning workout', 'Go for a 30-minute run or gym session', true, 'high', '2024-01-15T10:00:00.000Z', '2024-01-10T10:00:00.000Z'),
  ('2', 'Buy groceries', 'Milk, eggs, bread, vegetables, and fruits', false, 'medium', '2024-01-20T10:00:00.000Z', '2024-01-12T10:00:00.000Z'),
  ('3', 'Read for 30 minutes', 'Continue reading the current book', false, 'low', NULL, '2024-01-14T10:00:00.000Z');
