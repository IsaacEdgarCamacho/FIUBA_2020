export const categoryLabels = {
  academic: 'Académico',
  technology: 'Tecnológico',
  business: 'Negocio',
  personal: 'Personal',
} as const

export const priorityLabels = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
} as const

export const projectStatusLabels = {
  pending: 'Pendiente',
  active: 'Activo',
  paused: 'Pausado',
  completed: 'Finalizado',
} as const

export const taskStatusLabels = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada',
} as const

export function formatDate(value: string | null) {
  if (!value) return 'Sin fecha'
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${value.slice(0, 10)}T12:00:00`))
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date(value))
}

export function isTaskOverdue(task: { status: string; due_date: string | null }) {
  if (task.status === 'completed' || !task.due_date) return false
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const today = `${parts.find((part) => part.type === 'year')?.value}-${parts.find((part) => part.type === 'month')?.value}-${parts.find((part) => part.type === 'day')?.value}`
  return task.due_date < today
}

