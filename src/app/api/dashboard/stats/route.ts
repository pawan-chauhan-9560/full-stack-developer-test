import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user's teams (owned + member)
    const userTeams = await db.team.findMany({
      where: {
        OR: [
          { ownerId: user.id },
          {
            members: {
              some: {
                userId: user.id,
              },
            },
          },
        ],
      },
      select: { id: true },
    });

    // Fix the map syntax - remove the incorrect (any: any)
    const teamIds = userTeams.map(team => team.id);

    // Get all tasks from user's teams
    const tasks = await db.task.findMany({
      where: {
        teamId: {
          in: teamIds,
        },
      },
      select: {
        id: true,
        status: true,
        priority: true,
        dueDate: true,
        assignedTo: true,
        createdAt: true,
      },
    });

    // Calculate statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.status === 'DONE').length;
    const pendingTasks = tasks.filter(task => task.status !== 'DONE').length;
    
    // Calculate overdue tasks
    const now = new Date();
    const overdueTasks = tasks.filter(task => 
      task.dueDate && 
      new Date(task.dueDate) < now && 
      task.status !== 'DONE'
    ).length;

    // Tasks by status
    const tasksByStatus = {
      TODO: tasks.filter(task => task.status === 'TODO').length,
      IN_PROGRESS: tasks.filter(task => task.status === 'IN_PROGRESS').length,
      DONE: tasks.filter(task => task.status === 'DONE').length,
    };

    // Tasks by priority
    const tasksByPriority = {
      LOW: tasks.filter(task => task.priority === 'LOW').length,
      MEDIUM: tasks.filter(task => task.priority === 'MEDIUM').length,
      HIGH: tasks.filter(task => task.priority === 'HIGH').length,
    };

    // Get recent tasks for dashboard
    const recentTasks = await db.task.findMany({
      where: {
        teamId: {
          in: teamIds,
        },
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 5,
    });

    const stats = {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      totalTeams: teamIds.length,
      tasksByStatus,
      tasksByPriority,
      recentTasks,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}