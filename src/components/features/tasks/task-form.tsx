'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createTaskSchema, updateTaskSchema, CreateTaskInput, UpdateTaskInput } from '@/lib/validations';
import { TeamWithMembers, TaskWithRelations } from '@/types';

interface TaskFormProps {
  mode: 'create' | 'edit';
  teams: TeamWithMembers[];
  selectedTeam?: TeamWithMembers;
  initialData?: TaskWithRelations;
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function TaskForm({
  mode,
  teams,
  selectedTeam,
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}: TaskFormProps) {
  const schema = mode === 'create' ? createTaskSchema : updateTaskSchema;
  
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateTaskInput | UpdateTaskInput>({
    resolver: zodResolver(schema),
    defaultValues: mode === 'edit' && initialData ? {
      title: initialData.title,
      description: initialData.description || '',
      status: initialData.status,
      priority: initialData.priority,
      assignedTo: initialData.assignedTo || '',
      dueDate: initialData.dueDate ? new Date(initialData.dueDate).toISOString().slice(0, 16) : '',
    } : {
      status: 'TODO',
      priority: 'MEDIUM',
    },
  });

  const teamId = watch('teamId' as keyof (CreateTaskInput | UpdateTaskInput));
  const currentTeam = teams.find(t => t.id === teamId) || selectedTeam;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Task Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Task Title *</Label>
        <Input
          id="title"
          placeholder="Enter task title"
          {...register('title')}
        />
        {errors.title && (
          <p className="text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe the task..."
          className="min-h-[100px]"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Team Selection (only for create mode) */}
      {mode === 'create' && (
        <div className="space-y-2">
          <Label>Team *</Label>
          <Select
            value={teamId as string}
            onValueChange={(value) => setValue('teamId' as keyof (CreateTaskInput | UpdateTaskInput), value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a team" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((team) => (
                <SelectItem key={team.id} value={team.id}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.teamId && (
            <p className="text-sm text-red-600">{errors.teamId.message}</p>
          )}
        </div>
      )}

      {/* Assignee */}
      {currentTeam && currentTeam.members.length > 0 && (
        <div className="space-y-2">
          <Label>Assign to</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Select
              value={watch('assignedTo' as keyof (CreateTaskInput | UpdateTaskInput)) as string || ''}
              onValueChange={(value) => setValue('assignedTo' as keyof (CreateTaskInput | UpdateTaskInput), value || undefined)}
            >
              <SelectTrigger className="pl-10">
                <SelectValue placeholder="Select team member (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Unassigned</SelectItem>
                {currentTeam.members.map((member) => (
                  <SelectItem key={member.user.id} value={member.user.id}>
                    {member.user.name} ({member.user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Priority and Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={watch('priority' as keyof (CreateTaskInput | UpdateTaskInput)) as string}
            onValueChange={(value) => setValue('priority' as keyof (CreateTaskInput | UpdateTaskInput), value as 'LOW' | 'MEDIUM' | 'HIGH')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={watch('status' as keyof (CreateTaskInput | UpdateTaskInput)) as string}
            onValueChange={(value) => setValue('status' as keyof (CreateTaskInput | UpdateTaskInput), value as 'TODO' | 'IN_PROGRESS' | 'DONE')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODO">To Do</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="DONE">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Due Date */}
      <div className="space-y-2">
        <Label htmlFor="dueDate">Due Date</Label>
        <div className="relative">
          <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="dueDate"
            type="datetime-local"
            className="pl-10"
            {...register('dueDate')}
          />
        </div>
        {errors.dueDate && (
          <p className="text-sm text-red-600">{errors.dueDate.message}</p>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex items-center justify-end space-x-2 pt-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 
            (mode === 'create' ? 'Creating...' : 'Updating...') : 
            (mode === 'create' ? 'Create Task' : 'Update Task')
          }
        </Button>
      </div>
    </form>
  );
}