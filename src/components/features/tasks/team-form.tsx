'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createTeamSchema, updateTeamSchema, CreateTeamInput, UpdateTeamInput } from '@/lib/validations';
import { TeamWithMembers } from '@/types';

interface TeamFormProps {
  mode: 'create' | 'edit';
  initialData?: TeamWithMembers;
  onSubmit: (data: CreateTeamInput | UpdateTeamInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function TeamForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}: TeamFormProps) {
  const schema = mode === 'create' ? createTeamSchema : updateTeamSchema;
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTeamInput | UpdateTeamInput>({
    resolver: zodResolver(schema),
    defaultValues: mode === 'edit' && initialData ? {
      name: initialData.name,
      description: initialData.description || '',
    } : undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Users className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">
          {mode === 'create' ? 'Create New Team' : 'Edit Team'}
        </h3>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Team Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Team Name *</Label>
          <Input
            id="name"
            placeholder="Enter team name"
            {...register('name')}
          />
          {errors.name && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe your team's purpose and goals..."
            className="min-h-[100px]"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-sm text-red-600">{errors.description.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Help team members understand what this team is about
          </p>
        </div>

        {/* Team Guidelines (only for create mode) */}
        {mode === 'create' && (
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Team Guidelines</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• You will be the team owner and can invite members</li>
              <li>• Team members can create and manage tasks</li>
              <li>• You can assign different roles to team members</li>
              <li>• All team members can view team tasks and progress</li>
            </ul>
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex items-center justify-end space-x-2 pt-6">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 
              (mode === 'create' ? 'Creating...' : 'Updating...') : 
              (mode === 'create' ? 'Create Team' : 'Update Team')
            }
          </Button>
        </div>
      </form>
    </div>
  );
}