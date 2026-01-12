# Database Setup Guide

## PostgreSQL Database Configuration

This project uses PostgreSQL for persistent task storage in a serverless architecture.

### 1. Install PostgreSQL

**Windows:**
- Download from https://www.postgresql.org/download/windows/
- Or use Docker: `docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database

```sql
CREATE DATABASE productivity_hub;
```

Or using psql:
```bash
psql -U postgres
CREATE DATABASE productivity_hub;
\q
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/productivity_hub
```

Replace:
- `username` with your PostgreSQL username (default: `postgres`)
- `password` with your PostgreSQL password
- `localhost:5432` with your database host and port
- `productivity_hub` with your database name

### 4. Run Database Migration

```bash
npm run db:migrate
```

This will:
- Create the `tasks` table
- Set up indexes for performance
- Create triggers for automatic timestamp updates
- Insert initial sample data

### 5. Verify Database Connection

The app will automatically connect to the database when you start it. Check the console for any connection errors.

## Database Schema

The `tasks` table has the following structure:

- `id` (VARCHAR) - Primary key
- `title` (VARCHAR) - Task title
- `description` (TEXT) - Task description
- `completed` (BOOLEAN) - Completion status
- `priority` (VARCHAR) - Priority level (low, medium, high)
- `due_date` (TIMESTAMP) - Due date
- `created_at` (TIMESTAMP) - Creation timestamp
- `updated_at` (TIMESTAMP) - Last update timestamp (auto-updated)

## Serverless Architecture

All API routes (`/api/tasks/*`) are serverless functions that:
- Connect to PostgreSQL using connection pooling
- Scale automatically based on demand
- Can be deployed to Vercel, AWS Lambda, or other serverless platforms

## Troubleshooting

**Connection Error:**
- Verify DATABASE_URL is correct
- Check PostgreSQL is running: `pg_isready`
- Verify database exists: `psql -l`

**Migration Errors:**
- Ensure database exists
- Check user has CREATE TABLE permissions
- Review error messages in console
