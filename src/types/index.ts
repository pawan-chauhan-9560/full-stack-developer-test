import { User, Team, Task, Comment, TeamMember, TaskStatus, Priority, MemberRole } from 'node_modules_1/@prisma/client';

// Extended types with relations
export interface UserWithTeams extends User {
  ownedTeams: Team[];
  teamMembers: (TeamMember & {
    team: Team;
  })[];
}

export interface TeamWithMembers extends Team {
  owner: User;
  members: (TeamMember & {
    user: User;
  })[];
  _count?: {
    tasks: number;
    members: number;
  };
}

export interface TaskWithRelations extends Task {
  assignee: User | null;
  creator: User;
  team: Team;
  comments?: Comment[];
  _count?: {
    comments: number;
  };
}

export interface CommentWithUser extends Comment {
  user: User;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Dashboard types
export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  totalTeams: number;
  recentTasks: TaskWithRelations[];
  tasksByStatus: Record<TaskStatus, number>;
  tasksByPriority: Record<Priority, number>;
}

export interface TeamStats {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  totalMembers: number;
  tasksByStatus: Record<TaskStatus, number>;
  tasksByPriority: Record<Priority, number>;
  recentActivity: TaskWithRelations[];
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface TaskForm {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  assignedTo?: string;
}

export interface TeamForm {
  name: string;
  description?: string;
}

export interface ProfileForm {
  name: string;
  email: string;
  avatar?: string;
}

// Filter and search types
export interface TaskFilters {
  status?: TaskStatus;
  priority?: Priority;
  assignedTo?: string;
  teamId?: string;
  search?: string;
  dueDate?: 'overdue' | 'today' | 'week' | 'month';
}

export interface TeamFilters {
  search?: string;
  role?: MemberRole;
}

// Navigation types
export interface NavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number;
  children?: NavItem[];
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Activity types
export interface Activity {
  id: string;
  type: 'task_created' | 'task_updated' | 'task_completed' | 'team_joined' | 'comment_added';
  user: User;
  task?: Task;
  team?: Team;
  comment?: Comment;
  createdAt: Date;
  description: string;
}

// Chart data types
export interface ChartData {
  label: string;
  value: number;
  color?: string;
}

// File upload types
export interface FileUpload {
  file: File;
  preview?: string;
  progress?: number;
  error?: string;
}

// Export enum types for easier imports
export { TaskStatus, Priority, MemberRole } from 'node_modules_1/@prisma/client';