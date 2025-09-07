import { useState, useEffect, useCallback } from 'react';
import { TaskWithRelations, TaskFilters } from '@/types';
import { useToast } from '@/components/ui/use-toast';

interface UseTasksOptions {
  teamId?: string;
  initialFilters?: TaskFilters;
}

interface UseTasksReturn {
  tasks: TaskWithRelations[];
  loading: boolean;
  error: string | null;
  filters: TaskFilters;
  setFilters: (filters: TaskFilters) => void;
  createTask: (taskData: any) => Promise<TaskWithRelations | null>;
  updateTask: (taskId: string, updates: any) => Promise<TaskWithRelations | null>;
  deleteTask: (taskId: string) => Promise<boolean>;
  refreshTasks: () => Promise<void>;
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const { teamId, initialFilters = {} } = options;
  const [tasks, setTasks] = useState<TaskWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(initialFilters);
  const { toast } = useToast();

  const buildQueryParams = useCallback((currentFilters: TaskFilters) => {
    const params = new URLSearchParams();
    
    if (teamId) params.append('teamId', teamId);
    if (currentFilters.status) params.append('status', currentFilters.status);
    if (currentFilters.priority) params.append('priority', currentFilters.priority);
    if (currentFilters.assignedTo) params.append('assignedTo', currentFilters.assignedTo);
    if (currentFilters.search) params.append('search', currentFilters.search);
    
    return params.toString();
  }, [teamId]);

  const fetchTasks = useCallback(async (currentFilters: TaskFilters = filters) => {
    setLoading(true);
    setError(null);
    
    try {
      const queryParams = buildQueryParams(currentFilters);
      const response = await fetch(`/api/tasks?${queryParams}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setTasks(data.data || []);
      } else {
        throw new Error(data.error || 'Failed to fetch tasks');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [filters, buildQueryParams, toast]);

  const createTask = useCallback(async (taskData: any): Promise<TaskWithRelations | null> => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      const data = await response.json();

      if (data.success) {
        const newTask = data.data;
        setTasks(prev => [newTask, ...prev]);
        toast({
          title: 'Task created',
          description: 'Your task has been created successfully.',
        });
        return newTask;
      } else {
        throw new Error(data.error || 'Failed to create task');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return null;
    }
  }, [toast]);

  const updateTask = useCallback(async (taskId: string, updates: any): Promise<TaskWithRelations | null> => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (data.success) {
        const updatedTask = data.data;
        setTasks(prev => prev.map(task => 
          task.id === taskId ? updatedTask : task
        ));
        toast({
          title: 'Task updated',
          description: 'Your task has been updated successfully.',
        });
        return updatedTask;
      } else {
        throw new Error(data.error || 'Failed to update task');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return null;
    }
  }, [toast]);

  const deleteTask = useCallback(async (taskId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTasks(prev => prev.filter(task => task.id !== taskId));
        toast({
          title: 'Task deleted',
          description: 'The task has been deleted successfully.',
        });
        return true;
      } else {
        throw new Error('Failed to delete task');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete task';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return false;
    }
  }, [toast]);

  const refreshTasks = useCallback(() => {
    return fetchTasks(filters);
  }, [fetchTasks, filters]);

  // Update filters and refetch
  const updateFilters = useCallback((newFilters: TaskFilters) => {
    setFilters(newFilters);
    fetchTasks(newFilters);
  }, [fetchTasks]);

  // Initial fetch
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    filters,
    setFilters: updateFilters,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks,
  };
}

// Additional utility hooks for specific task operations
export function useTaskById(taskId: string) {
  const [task, setTask] = useState<TaskWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) return;

    const fetchTask = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/tasks/${taskId}`);
        const data = await response.json();
        
        if (data.success) {
          setTask(data.data);
        } else {
          throw new Error(data.error || 'Failed to fetch task');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  return { task, loading, error, setTask };
}

export function useTaskComments(taskId: string) {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`);
      const data = await response.json();
      
      if (data.success) {
        setComments(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const addComment = useCallback(async (content: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (data.success) {
        setComments(prev => [data.data, ...prev]);
        toast({
          title: 'Comment added',
          description: 'Your comment has been added successfully.',
        });
        return true;
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add comment.',
        variant: 'destructive',
      });
      return false;
    }
  }, [taskId, toast]);

  useEffect(() => {
    if (taskId) {
      fetchComments();
    }
  }, [taskId, fetchComments]);

  return {
    comments,
    loading,
    addComment,
    refreshComments: fetchComments,
  };
}