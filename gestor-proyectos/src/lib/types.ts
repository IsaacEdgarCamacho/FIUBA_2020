export type ProjectCategory = 'academic' | 'technology' | 'business' | 'personal'
export type ProjectPriority = 'low' | 'medium' | 'high'
export type ProjectStatus = 'pending' | 'active' | 'paused' | 'completed'
export type TaskStatus = 'pending' | 'in_progress' | 'completed'

export interface Project {
  id: string
  owner_id: string
  name: string
  description: string | null
  category: ProjectCategory
  priority: ProjectPriority
  status: ProjectStatus
  start_date: string | null
  end_date: string | null
  created_at: string
  updated_at: string
  tasks?: Task[]
}

export interface Task {
  id: string
  project_id: string
  owner_id: string
  title: string
  description: string | null
  priority: ProjectPriority
  status: TaskStatus
  start_date: string | null
  due_date: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
  project?: Pick<Project, 'id' | 'name'>
}

export interface ActivityLog {
  id: string
  owner_id: string
  project_id: string | null
  task_id: string | null
  event_type: string
  description: string
  created_at: string
}

