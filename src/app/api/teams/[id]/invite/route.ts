import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { inviteTeamMemberSchema } from '@/lib/validations';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = inviteTeamMemberSchema.parse(body);

    // Check if user has permission to invite (owner or admin)
    const teamMember = await db.teamMember.findFirst({
      where: {
        teamId: params.id,
        userId: user.id,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
      include: {
        team: true,
      },
    });

    if (!teamMember) {
      return NextResponse.json(
        { error: 'Insufficient permissions to invite members' },
        { status: 403 }
      );
    }

    // Check if user exists
    const invitedUser = await db.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!invitedUser) {
      return NextResponse.json(
        { error: 'User with this email does not exist' },
        { status: 404 }
      );
    }

    // Check if user is already a team member
    const existingMember = await db.teamMember.findFirst({
      where: {
        teamId: params.id,
        userId: invitedUser.id,
      },
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a member of this team' },
        { status: 400 }
      );
    }

    // Add user to team
    const newMember = await db.teamMember.create({
      data: {
        teamId: params.id,
        userId: invitedUser.id,
        role: validatedData.role,
      },
      include: {
        user: {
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
      },
    });

    // TODO: Send email notification to invited user
    // This would be implemented with an email service like SendGrid, Resend, etc.

    return NextResponse.json({
      success: true,
      data: newMember,
      message: `${invitedUser.name} has been added to ${teamMember.team.name}`,
    });
  } catch (error) {
    console.error('Invite team member error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Get pending invites for a team
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user has access to the team
    const teamMember = await db.teamMember.findFirst({
      where: {
        teamId: params.id,
        userId: user.id,
      },
    });

    if (!teamMember) {
      return NextResponse.json(
        { error: 'Team not found or access denied' },
        { status: 404 }
      );
    }

    // For now, just return team members since we don't have a separate invites table
    // In a production app, you'd have a separate invites table for pending invitations
    const members = await db.teamMember.findMany({
      where: {
        teamId: params.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        joinedAt: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      data: members,
    });
  } catch (error) {
    console.error('Get team invites error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}