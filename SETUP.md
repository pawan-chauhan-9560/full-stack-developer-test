# TaskFlow Setup Guide

This guide will help you set up the TaskFlow project locally for development and testing.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** - [Download](https://nodejs.org/)
- **PostgreSQL 14+** - [Download](https://www.postgresql.org/download/)
- **Git** - [Download](https://git-scm.com/)
- **Docker & Docker Compose** (optional) - [Download](https://www.docker.com/)

## Quick Start (Local Development)

### 1. Clone the Repository

```bash
git clone <your-forked-repo-url>
cd task-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

#### Option A: Local PostgreSQL

1. **Create Database and User:**
```sql
-- Connect to PostgreSQL as superuser
sudo -u postgres psql

-- Create database and user
CREATE DATABASE taskmanager;
CREATE USER taskuser WITH ENCRYPTED PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE taskmanager TO taskuser;

-- Exit PostgreSQL
\q
```

2. **Set Environment Variables:**
```bash
cp .env.example .env
```

Edit `.env` file:
```env
DATABASE_URL="postgresql://taskuser:password@localhost:5432/taskmanager"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret-here"
NODE_ENV="development"
```

#### Option B: Docker PostgreSQL

```bash
docker run --name taskflow-postgres \
  -e POSTGRES_DB=taskmanager \
  -e POSTGRES_USER=taskuser \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15-alpine
```

### 4. Database Migration

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Seed database with sample data
npx prisma db seed
```

### 5. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## Docker Setup (Recommended for Production-like Environment)

### 1. Using Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 2. Individual Docker Commands

```bash
# Build the application image
docker build -t taskflow .

# Run with linked PostgreSQL
docker run -d --name taskflow-postgres \
  -e POSTGRES_DB=taskmanager \
  -e POSTGRES_USER=taskuser \
  -e POSTGRES_PASSWORD=password \
  postgres:15-alpine

docker run -d --name taskflow-app \
  --link taskflow-postgres:postgres \
  -e DATABASE_URL="postgresql://taskuser:password@postgres:5432/taskmanager" \
  -p 3000:3000 \
  taskflow
```

## Testing

### Unit Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### E2E Tests (Optional)

```bash
# Install Cypress
npm install -D cypress

# Run Cypress tests
npx cypress open
```

## Database Management

### Prisma Studio (Database GUI)

```bash
npx prisma studio
```

This opens a web interface at [http://localhost:5555](http://localhost:5555) to view and edit your data.

### Common Prisma Commands

```bash
# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Deploy migrations to production
npx prisma migrate deploy

# Generate Prisma client after schema changes
npx prisma generate

# Create new migration
npx prisma migrate dev --name migration-name
```

## Deployment

### Vercel (Recommended for Frontend)

1. **Connect to GitHub:**
   - Go to [Vercel](https://vercel.com)
   - Import your forked repository

2. **Set Environment Variables in Vercel:**
   ```
   DATABASE_URL=your-production-database-url
   NEXTAUTH_SECRET=your-production-secret
   NEXTAUTH_URL=https://your-app.vercel.app
   JWT_SECRET=your-production-jwt-secret
   ```

3. **Deploy:**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

### Railway (Recommended for Database)

1. **Create PostgreSQL Database:**
   - Go to [Railway](https://railway.app)
   - Create new project
   - Add PostgreSQL service

2. **Get Database URL:**
   - Copy the DATABASE_URL from Railway dashboard
   - Update your environment variables

### Manual Production Setup

1. **Build Application:**
```bash
npm run build
npm start
```

2. **Environment Variables:**
```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://yourdomain.com
JWT_SECRET=your-production-jwt-secret
```

## Troubleshooting

### Common Issues

1. **Database Connection Error:**
   - Verify PostgreSQL is running
   - Check DATABASE_URL format
   - Ensure database and user exist

2. **Prisma Client Error:**
   ```bash
   npx prisma generate
   ```

3. **Migration Issues:**
   ```bash
   npx prisma db push
   ```

4. **Port Already in Use:**
   ```bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

5. **Node Modules Issues:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### Environment Variables

Ensure all required environment variables are set:

- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Secret for NextAuth.js
- `JWT_SECRET` - Secret for JWT tokens
- `NEXTAUTH_URL` - Application URL

### Database Schema Updates

When you modify the Prisma schema:

1. Generate migration:
   ```bash
   npx prisma migrate dev --name describe-changes
   ```

2. Update Prisma client:
   ```bash
   npx prisma generate
   ```

3. Restart development server:
   ```bash
   npm run dev
   ```

## Development Workflow

1. **Feature Development:**
   ```bash
   git checkout -b feature/new-feature
   # Make changes
   npm test
   git commit -m "Add new feature"
   git push origin feature/new-feature
   ```

2. **Database Changes:**
   ```bash
   # Modify prisma/schema.prisma
   npx prisma migrate dev --name add-new-field
   npx prisma generate
   ```

3. **Testing:**
   ```bash
   npm run test
   npm run test:coverage
   ```

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Support

If you encounter any issues:

1. Check this setup guide
2. Review the main README.md
3. Check existing GitHub issues
4. Create a new issue with detailed information

---

**Happy coding! 🚀**