import { supabase } from './supabase'
import { formatError } from './errors'
import { priorityLabels, projectStatusLabels, taskStatusLabels } from './format'
import type { ActivityLog, Project, Task } from './types'

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

function throwQueryError(query: string, error: unknown): never {
  throw new Error(`${query}: ${formatError(error)}`)
}

export async function listProjects(): Promise<Project[]> {
  const { data, error } = await client()
    .from('projects')
    .select('*, tasks(id, status)')
    .order('updated_at', { ascending: false })
  if (error) throwQueryError('projects', error)
  return data as Project[]
}

export async function getProject(id: string): Promise<Project | null> {
  const { data, error } = await client()
    .from('projects')
    .select('*, tasks(*)')
    .eq('id', id)
    .maybeSingle()
  if (error) throwQueryError('projects detail', error)
  return data as Project | null
}

export async function saveProject(
  project: Partial<Project>,
): Promise<Project> {
  const { data: sessionData } = await client().auth.getSession()
  const user = sessionData.session?.user
  if (!user) throw new Error('La sesión ha expirado.')

  if (project.id) {
    const { data: previousData, error: previousError } = await client()
      .from('projects')
      .select('status, priority')
      .eq('id', project.id)
      .single()
    if (previousError) throwQueryError('projects current values', previousError)
    const previous = previousData as Pick<Project, 'status' | 'priority'>

    const { data, error } = await client()
      .from('projects')
      .update({
        name: project.name,
        description: project.description,
        category: project.category,
        priority: project.priority,
        status: project.status,
        start_date: project.start_date,
        end_date: project.end_date,
      })
      .eq('id', project.id)
      .select()
      .single()
    if (error) throwQueryError('projects update', error)
    const updatedProject = data as Project
    let loggedChanges = 0
    if (previous.status !== updatedProject.status) {
      const eventType = updatedProject.status === 'completed' ? 'project_completed' : 'project_status_changed'
      await logActivity(
        eventType,
        `El proyecto "${updatedProject.name}" pasó de ${projectStatusLabels[previous.status]} a ${projectStatusLabels[updatedProject.status]}.`,
        updatedProject.id,
      )
      loggedChanges += 1
    }
    if (previous.priority !== updatedProject.priority) {
      await logActivity(
        'project_priority_changed',
        `La prioridad del proyecto "${updatedProject.name}" cambió de ${priorityLabels[previous.priority]} a ${priorityLabels[updatedProject.priority]}.`,
        updatedProject.id,
      )
      loggedChanges += 1
    }
    if (!loggedChanges) {
      await logActivity('project_updated', `Se modificó el proyecto "${updatedProject.name}".`, updatedProject.id)
    }
    return updatedProject
  }

  const { data, error } = await client()
    .from('projects')
    .insert({
      owner_id: user.id,
      name: project.name,
      description: project.description ?? null,
      category: project.category,
      priority: project.priority,
      status: project.status,
      start_date: project.start_date ?? null,
      end_date: project.end_date ?? null,
    })
    .select()
    .single()
  if (error) throwQueryError('projects insert', error)
  await logActivity('project_created', `Se creó el proyecto "${data.name}".`, data.id)
  return data as Project
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await client().from('projects').delete().eq('id', id)
  if (error) throwQueryError('projects delete', error)
}

export async function listTasks(projectId?: string): Promise<Task[]> {
  let query = client()
    .from('tasks')
    .select('*, project:projects(id, name)')
    .order('due_date', { ascending: true, nullsFirst: false })
  if (projectId) query = query.eq('project_id', projectId)
  const { data, error } = await query
  if (error) throwQueryError('tasks', error)
  return data as Task[]
}

export async function saveTask(task: Partial<Task>): Promise<Task> {
  const { data: sessionData } = await client().auth.getSession()
  const user = sessionData.session?.user
  if (!user) throw new Error('La sesión ha expirado.')
  if (!task.project_id) throw new Error('Toda tarea debe pertenecer a un proyecto.')

  const { data: project, error: projectError } = await client()
    .from('projects')
    .select('id')
    .eq('id', task.project_id)
    .maybeSingle()
  if (projectError) throwQueryError('task project validation', projectError)
  if (!project) throw new Error('El proyecto seleccionado no pertenece al usuario actual.')

  if (task.id) {
    const { data: previousData, error: previousError } = await client()
      .from('tasks')
      .select('status, priority')
      .eq('id', task.id)
      .single()
    if (previousError) throwQueryError('tasks current values', previousError)
    const previous = previousData as Pick<Task, 'status' | 'priority'>

    const { data, error } = await client()
      .from('tasks')
      .update({
        project_id: task.project_id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        start_date: task.start_date,
        due_date: task.due_date,
      })
      .eq('id', task.id)
      .select()
      .single()
    if (error) throwQueryError('tasks update', error)
    const updatedTask = data as Task
    let loggedChanges = 0
    if (previous.status !== updatedTask.status) {
      const eventType = updatedTask.status === 'completed' ? 'task_completed' : 'task_status_changed'
      await logActivity(
        eventType,
        `La tarea "${updatedTask.title}" pasó de ${taskStatusLabels[previous.status]} a ${taskStatusLabels[updatedTask.status]}.`,
        updatedTask.project_id,
        updatedTask.id,
      )
      loggedChanges += 1
    }
    if (previous.priority !== updatedTask.priority) {
      await logActivity(
        'task_priority_changed',
        `La prioridad de la tarea "${updatedTask.title}" cambió de ${priorityLabels[previous.priority]} a ${priorityLabels[updatedTask.priority]}.`,
        updatedTask.project_id,
        updatedTask.id,
      )
      loggedChanges += 1
    }
    if (!loggedChanges) {
      await logActivity('task_updated', `Se modificó la tarea "${updatedTask.title}".`, updatedTask.project_id, updatedTask.id)
    }
    return updatedTask
  }

  const { data, error } = await client()
    .from('tasks')
    .insert({
      owner_id: user.id,
      project_id: task.project_id,
      title: task.title,
      description: task.description ?? null,
      priority: task.priority,
      status: task.status,
      start_date: task.start_date ?? null,
      due_date: task.due_date ?? null,
    })
    .select()
    .single()
  if (error) throwQueryError('tasks insert', error)
  await logActivity('task_created', `Se creó la tarea "${data.title}".`, data.project_id, data.id)
  return data as Task
}

export async function deleteTask(task: Task): Promise<void> {
  const { error } = await client().from('tasks').delete().eq('id', task.id)
  if (error) throwQueryError('tasks delete', error)
  await logActivity('task_deleted', `Se eliminó la tarea "${task.title}".`, task.project_id)
}

export async function listActivity(limit = 20, projectId?: string): Promise<ActivityLog[]> {
  let query = client()
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (projectId) query = query.eq('project_id', projectId)
  const { data, error } = await query
  if (error) throwQueryError('activity_logs', error)
  return data as ActivityLog[]
}

async function logActivity(
  eventType: string,
  description: string,
  projectId: string,
  taskId?: string,
) {
  const { data: sessionData } = await client().auth.getSession()
  const user = sessionData.session?.user
  if (!user) return
  const { error } = await client().from('activity_logs').insert({
    owner_id: user.id,
    project_id: projectId,
    task_id: taskId ?? null,
    event_type: eventType,
    description,
  })
  if (error) throwQueryError('activity_logs insert', error)
}
