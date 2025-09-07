import { PrismaClient } from 'node_modules_1/@prisma/client';
import bcrypt from 'node_modules_1/@types/bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo users
  const adminPassword = await bcrypt.hash('password123', 12);
  const userPassword = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskflow.com' },
    update: {},
    create: {
      email: 'admin@taskflow.com',
      name: 'Admin User',
      passwordHash: adminPassword,
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=0ea5e9&color=fff&size=128',
    },
  });

  const john = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      name: 'John Doe',
      passwordHash: userPassword,
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=10b981&color=fff&size=128',
    },
  });

  const jane = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      name: 'Jane Smith',
      passwordHash: userPassword,
      avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=f59e0b&color=fff&size=128',
    },
  });

  console.log('👥 Created demo users');

  // Create demo teams
  const devTeam = await prisma.team.create({
    data: {
      name: 'Development Team',
      description: 'Main development team working on core features',
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: 'OWNER' },
          { userId: john.id, role: 'ADMIN' },
          { userId: jane.id, role: 'MEMBER' },
        ],
      },
    },
  });

  const designTeam = await prisma.team.create({
    data: {
      name: 'Design Team',
      description: 'UI/UX design and user research team',
      ownerId: john.id,
      members: {
        create: [
          { userId: john.id, role: 'OWNER' },
          { userId: jane.id, role: 'ADMIN' },
        ],
      },
    },
  });

  console.log('🏢 Created demo teams');

  // Create demo tasks
  const tasks = [
    {
      title: 'Setup project database',
      description: 'Configure PostgreSQL database and setup Prisma schema',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      assignedTo: admin.id,
      teamId: devTeam.id,
      createdBy: admin.id,
      dueDate: new Date('2024-01-15'),
    },
    {
      title: 'Implement user authentication',
      description: 'Add JWT-based authentication with login and registration',
      status: 'IN_PROGRESS' as const,
      priority: 'HIGH' as const,
      assignedTo: john.id,
      teamId: devTeam.id,
      createdBy: admin.id,
      dueDate: new Date('2024-01-20'),
    },
    {
      title: 'Design task management interface',
      description: 'Create mockups and prototypes for task management UI',
      status: 'TODO' as const,
      priority: 'MEDIUM' as const,
      assignedTo: jane.id,
      teamId: designTeam.id,
      createdBy: john.id,
      dueDate: new Date('2024-01-25'),
    },
    {
      title: 'Write API documentation',
      description: 'Document all REST API endpoints with examples',
      status: 'TODO' as const,
      priority: 'MEDIUM' as const,
      assignedTo: john.id,
      teamId: devTeam.id,
      createdBy: admin.id,
      dueDate: new Date('2024-01-30'),
    },
    {
      title: 'Setup CI/CD pipeline',
      description: 'Configure automated testing and deployment pipeline',
      status: 'TODO' as const,
      priority: 'LOW' as const,
      assignedTo: admin.id,
      teamId: devTeam.id,
      createdBy: admin.id,
      dueDate: new Date('2024-02-05'),
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }

  console.log('📋 Created demo tasks');

  // Create demo comments
  const sampleTask = await prisma.task.findFirst({
    where: { title: 'Implement user authentication' },
  });

  if (sampleTask) {
    await prisma.comment.createMany({
      data: [
        {
          content: 'Started working on the JWT implementation. Should have initial version ready by tomorrow.',
          taskId: sampleTask.id,
          userId: john.id,
        },
        {
          content: 'Great! Make sure to implement proper token refresh mechanism.',
          taskId: sampleTask.id,
          userId: admin.id,
        },
        {
          content: 'Will do! Also planning to add rate limiting for login attempts.',
          taskId: sampleTask.id,
          userId: john.id,
        },
      ],
    });
  }

  console.log('💬 Created demo comments');
  console.log('✅ Database seeding completed!');
  
  console.log('\n📧 Demo accounts:');
  console.log('Admin: admin@taskflow.com / password123');
  console.log('User 1: john@example.com / password123');
  console.log('User 2: jane@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });