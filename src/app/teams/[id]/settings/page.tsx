'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  ArrowLeft, 
  Settings, 
  Users, 
  Trash2, 
  UserPlus, 
  Crown,
  Shield,
  User,
  Mail
} from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { updateTeamSchema, inviteTeamMemberSchema, UpdateTeamInput, InviteTeamMemberInput } from '@/lib/validations';
import { TeamWithMembers } from '@/types';
import { getInitials } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

export default function TeamSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.id as string;
  const { toast } = useToast();
  
  const [team, setTeam] = useState<TeamWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [inviting, setInviting] = useState(false);

  // Team update form
  const teamForm = useForm<UpdateTeamInput>({
    resolver: zodResolver(updateTeamSchema),
  });

  // Invite member form
  const inviteForm = useForm<InviteTeamMemberInput>({
    resolver: zodResolver(inviteTeamMemberSchema),
  });

  useEffect(() => {
    if (teamId) {
      fetchTeam();
    }
  }, [teamId]);

  const fetchTeam = async () => {
    try {
      const response = await fetch(`/api/teams/${teamId}`);
      if (response.ok) {
        const data = await response.json();
        setTeam(data.data);
        
        // Populate form
        teamForm.setValue('name', data.data.name);
        teamForm.setValue('description', data.data.description || '');
      } else {
        throw new Error('Failed to fetch team');
      }
    } catch (error) {
      console.error('Error fetching team:', error);
      toast({
        title: 'Error',
        description: 'Failed to load team data.',
        variant: 'destructive',
      });
      router.push('/teams');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTeam = async (data: UpdateTeamInput) => {
    setUpdating(true);
    try {
      const response = await fetch(`/api/teams/${teamId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setTeam(result.data);
        toast({
          title: 'Team updated',
          description: 'Team information has been updated successfully.',
        });
      } else {
        throw new Error(result.error || 'Failed to update team');
      }
    } catch (error) {
      console.error('Update team error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update team.',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleInviteMember = async (data: InviteTeamMemberInput) => {
    setInviting(true);
    try {
      const response = await fetch(`/api/teams/${teamId}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        fetchTeam(); // Refresh team data
        inviteForm.reset();
        toast({
          title: 'Member invited',
          description: result.message || 'Team member has been added successfully.',
        });
      } else {
        throw new Error(result.error || 'Failed to invite member');
      }
    } catch (error) {
      console.error('Invite member error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to invite member.',
        variant: 'destructive',
      });
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!confirm('Are you sure you want to delete this team? This action cannot be undone and will delete all associated tasks.')) {
      return;
    }

    try {
      const response = await fetch(`/api/teams/${teamId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast({
          title: 'Team deleted',
          description: 'The team has been deleted successfully.',
        });
        router.push('/teams');
      } else {
        throw new Error('Failed to delete team');
      }
    } catch (error) {
      console.error('Delete team error:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete team.',
        variant: 'destructive',
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-64"></div>
            <div className="h-96 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold mb-2">Team not found</h3>
          <p className="text-muted-foreground mb-4">
            The team you're trying to manage doesn't exist or you don't have permission to manage it.
          </p>
          <Link href="/teams">
            <Button variant="outline">Back to Teams</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link href={`/teams/${teamId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Team Settings</h1>
            <p className="text-muted-foreground">
              Manage {team.name} settings and members
            </p>
          </div>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="danger">Danger Zone</TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="mr-2 h-5 w-5" />
                  Team Information
                </CardTitle>
                <CardDescription>
                  Update your team's basic information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={teamForm.handleSubmit(handleUpdateTeam)} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Team Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter team name"
                      {...teamForm.register('name')}
                    />
                    {teamForm.formState.errors.name && (
                      <p className="text-sm text-red-600">{teamForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your team..."
                      className="min-h-[100px]"
                      {...teamForm.register('description')}
                    />
                    {teamForm.formState.errors.description && (
                      <p className="text-sm text-red-600">{teamForm.formState.errors.description.message}</p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={updating}>
                      {updating ? 'Updating...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Members Management */}
          <TabsContent value="members">
            <div className="space-y-6">
              {/* Invite Member */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <UserPlus className="mr-2 h-5 w-5" />
                    Invite Member
                  </CardTitle>
                  <CardDescription>
                    Add new members to your team
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={inviteForm.handleSubmit(handleInviteMember)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="user@example.com"
                            className="pl-10"
                            {...inviteForm.register('email')}
                          />
                        </div>
                        {inviteForm.formState.errors.email && (
                          <p className="text-sm text-red-600">{inviteForm.formState.errors.email.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>Role</Label>
                        <Select
                          value={inviteForm.watch('role')}
                          onValueChange={(value) => inviteForm.setValue('role', value as 'ADMIN' | 'MEMBER')}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MEMBER">Member</SelectItem>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button type="submit" disabled={inviting}>
                      {inviting ? 'Inviting...' : 'Send Invite'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Current Members */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="mr-2 h-5 w-5" />
                    Team Members ({team.members.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {team.members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarImage src={member.user.avatar || ''} />
                            <AvatarFallback>
                              {getInitials(member.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.user.name}</p>
                            <p className="text-sm text-muted-foreground">{member.user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getRoleIcon(member.role)}
                          <span className="text-sm font-medium">{member.role}</span>
                          {member.role !== 'OWNER' && (
                            <Button variant="ghost" size="sm" className="text-red-600">
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Danger Zone */}
          <TabsContent value="danger">
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center text-red-600">
                  <Trash2 className="mr-2 h-5 w-5" />
                  Danger Zone
                </CardTitle>
                <CardDescription>
                  Irreversible and destructive actions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                  <h3 className="font-medium text-red-800 mb-2">Delete Team</h3>
                  <p className="text-sm text-red-600 mb-4">
                    This will permanently delete the team, all tasks, and remove all members. 
                    This action cannot be undone.
                  </p>
                  <Button 
                    variant="destructive" 
                    onClick={handleDeleteTeam}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Team
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}