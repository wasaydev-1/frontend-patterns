// Database migration utility
// Run this to set up the database schema
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';
import { query } from './connection';

// Load environment variables from .env.local
config({ path: join(process.cwd(), '.env.local') });

export async function runMigrations() {
  try {
    console.log('🔄 Starting database migrations...');
    
    // Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set. Please create a .env.local file with your database connection string.');
    }
    
    // Execute statements in order
    console.log('📝 Creating tasks table...');
    await query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high')),
        due_date TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tasks table created');
    
    console.log('📝 Creating indexes...');
    await query('CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed)');
    await query('CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC)');
    console.log('✅ Indexes created');
    
    console.log('📝 Creating update function...');
    await query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql'
    `);
    console.log('✅ Update function created');
    
    console.log('📝 Creating trigger...');
    await query('DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks');
    await query(`
      CREATE TRIGGER update_tasks_updated_at
      BEFORE UPDATE ON tasks
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
    `);
    console.log('✅ Trigger created');
    
    console.log('📝 Inserting initial data...');
   
    // Insert new sample data
    await query(`
      INSERT INTO tasks (id, title, description, completed, priority, due_date, created_at)
      VALUES
        ('1', 'Morning workout', 'Go for a 30-minute run or gym session', true, 'high', '2024-01-15T10:00:00.000Z', '2024-01-10T10:00:00.000Z'),
        ('2', 'Buy groceries', 'Milk, eggs, bread, vegetables, and fruits', false, 'medium', '2024-01-20T10:00:00.000Z', '2024-01-12T10:00:00.000Z'),
        ('3', 'Read for 30 minutes', 'Continue reading the current book', false, 'low', NULL, '2024-01-14T10:00:00.000Z')
    `);
    console.log('✅ Initial data inserted');
    
    console.log('✅ Database migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
    throw error;
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('🎉 Migration process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration process failed');
      process.exit(1);
    });
}
