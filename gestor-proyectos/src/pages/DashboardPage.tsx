import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock3, FolderKanban, Plus } from 'lucide-react'
import { listActivity, listProjects, listTasks } from '../lib/repositories'
import type { ActivityLog, Project, Task } from '../lib/types'
import { formatDate, formatDateTime, isTaskOverdue, priorityLabels } from '../lib/format'
import { calculateProjectProgress } from '../lib/progress'
import { formatError } from '../lib/errors'

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [activity, setActivity] = useState<ActivityLog[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void Promise.allSettled([
      listProjects(),
      listTasks(),
      listActivity(10),
    ]).then(([projectsResult, tasksResult, activityResult]) => {
      const failures: string[] = []

      if (projectsResult.status === 'fulfilled') setProjects(projectsResult.value)
      else failures.push(`Proyectos: ${formatError(projectsResult.reason)}`)

      if (tasksResult.status === 'fulfilled') setTasks(tasksResult.value)
      else failures.push(`Tareas: ${formatError(tasksResult.reason)}`)

      if (activityResult.status === 'fulfilled') setActivity(activityResult.value)
      else failures.push(`Actividad: ${formatError(activityResult.reason)}`)

      setError(failures.join(' · '))
      setLoading(false)
    })
  }, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)
  const overdue = tasks.filter(isTaskOverdue)
  const upcoming = tasks.filter((task) => {
    if (!task.due_date || task.status === 'completed') return false
    const due = new Date(`${task.due_date}T12:00:00`)
    return due >= today && due <= nextWeek
  })

  const cards = [
    { label: 'Proyectos totales', value: projects.length, icon: FolderKanban, to: '/projects' },
    { label: 'Activos', value: projects.filter((item) => item.status === 'active').length, icon: FolderKanban, to: '/projects?status=active' },
    { label: 'Finalizados', value: projects.filter((item) => item.status === 'completed').length, icon: CheckCircle2, to: '/projects?status=completed' },
    { label: 'Pendientes', value: tasks.filter((item) => item.status === 'pending').length, icon: Clock3, to: '/tasks?status=pending' },
    { label: 'En progreso', value: tasks.filter((item) => item.status === 'in_progress').length, icon: AlertCircle, to: '/tasks?status=in_progress' },
    { label: 'Completadas', value: tasks.filter((item) => item.status === 'completed').length, icon: CheckCircle2, to: '/tasks?status=completed' },
    { label: 'Vencidas', value: overdue.length, icon: AlertCircle, to: '/tasks?overdue=true' },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Resumen de tus proyectos y tareas</p>
        </div>
        <div className="flex gap-2">
          <Link to="/projects" className="flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white">
            <Plus size={17} /> Proyecto
          </Link>
          <Link to="/tasks?new=1" className="flex items-center gap-2 rounded-lg border border-sky-600 px-3 py-2 text-sm font-semibold text-sky-700 dark:text-sky-300">
            <Plus size={17} /> Tarea
          </Link>
        </div>
      </div>

      {error && <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950/40">{error}</div>}

      {loading ? (
        <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">Cargando datos del dashboard...</p>
      ) : (
      <>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-7">
        {cards.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Icon className="mb-3 text-sky-600" size={22} />
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          </Link>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Próximos 7 días</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">No hay tareas próximas.</p>
          ) : upcoming.map((task) => (
            <Link key={task.id} to="/tasks" className="flex items-center justify-between border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
              <div>
                <p className="font-medium">{task.title}</p>
                <p className="text-xs text-slate-500">{task.project?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">{formatDate(task.due_date)}</p>
                <p className="text-xs text-slate-500">{priorityLabels[task.priority]}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Tareas vencidas</h2>
          {overdue.length === 0 ? (
            <p className="text-sm text-slate-500">No hay tareas vencidas.</p>
          ) : overdue.slice(0, 8).map((task) => (
            <Link key={task.id} to="/tasks" className="flex items-center justify-between border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
              <div>
                <p className="font-medium text-red-700 dark:text-red-300">{task.title}</p>
                <p className="text-xs text-slate-500">{task.project?.name}</p>
              </div>
              <p className="text-sm">{formatDate(task.due_date)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Progreso por proyecto</h2>
          {projects.map((project) => {
            const projectTasks = tasks.filter((task) => task.project_id === project.id)
            const progress = calculateProjectProgress(projectTasks)
            return (
              <Link key={project.id} to={`/projects/${project.id}`} className="block border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
                <div className="mb-2 flex justify-between text-sm"><span>{project.name}</span><span>{progress}%</span></div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-sky-500" style={{ width: `${progress}%` }} /></div>
              </Link>
            )
          })}
          {projects.length === 0 && <p className="text-sm text-slate-500">No hay proyectos.</p>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Actividad reciente</h2>
          {activity.map((item) => (
            <div key={item.id} className="border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
              <p className="text-sm">{item.description}</p>
              <p className="mt-1 text-xs text-slate-500">{formatDateTime(item.created_at)}</p>
            </div>
          ))}
          {activity.length === 0 && <p className="text-sm text-slate-500">Todavía no hay actividad.</p>}
        </div>
      </section>
      </>
      )}
    </div>
  )
}
