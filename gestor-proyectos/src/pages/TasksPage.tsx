import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { deleteTask, listProjects, listTasks, saveTask } from '../lib/repositories'
import type { Project, ProjectPriority, Task, TaskStatus } from '../lib/types'
import { categoryLabels, formatDate, isTaskOverdue, priorityLabels, taskStatusLabels } from '../lib/format'

const emptyTask = {
  project_id: '',
  title: '',
  description: '',
  priority: 'medium' as ProjectPriority,
  status: 'pending' as TaskStatus,
  start_date: '',
  due_date: '',
}

export default function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(() => searchParams.get('new') === '1')
  const [editing, setEditing] = useState<Task | null>(null)
  const [form, setForm] = useState({
    ...emptyTask,
    project_id: searchParams.get('project') ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [view, setView] = useState<'list' | 'kanban'>('list')
  const [sortBy, setSortBy] = useState<'due_date' | 'priority' | 'created_at'>('due_date')
  const statusFilter = searchParams.get('status') ?? ''
  const projectFilter = searchParams.get('project') ?? ''
  const categoryFilter = searchParams.get('category') ?? ''
  const priorityFilter = searchParams.get('priority') ?? ''
  const overdueFilter = searchParams.get('overdue') === 'true'

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const [nextTasks, nextProjects] = await Promise.all([listTasks(), listProjects()])
      setTasks(nextTasks)
      setProjects(nextProjects)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudieron cargar las tareas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void Promise.all([listTasks(), listProjects()])
      .then(([nextTasks, nextProjects]) => {
        setTasks(nextTasks)
        setProjects(nextProjects)
        setLoading(false)
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : 'No se pudieron cargar las tareas.')
        setLoading(false)
      })
  }, [])

  const filtered = useMemo(() => {
    const result = tasks.filter((task) =>
      (!statusFilter || task.status === statusFilter) &&
      (!projectFilter || task.project_id === projectFilter) &&
      (!categoryFilter || projects.find((project) => project.id === task.project_id)?.category === categoryFilter) &&
      (!priorityFilter || task.priority === priorityFilter) &&
      (!overdueFilter || isTaskOverdue(task)),
    )
    return result.sort((left, right) => {
      if (sortBy === 'priority') {
        const rank = { high: 0, medium: 1, low: 2 }
        return rank[left.priority] - rank[right.priority]
      }
      if (sortBy === 'created_at') {
        return right.created_at.localeCompare(left.created_at)
      }
      return (left.due_date ?? '9999-12-31').localeCompare(right.due_date ?? '9999-12-31')
    })
  }, [tasks, projects, statusFilter, projectFilter, categoryFilter, priorityFilter, overdueFilter, sortBy])

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyTask, project_id: projectFilter || projects[0]?.id || '' })
    setFormOpen(true)
  }

  const openEdit = (task: Task) => {
    setEditing(task)
    setForm({
      project_id: task.project_id,
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      status: task.status,
      start_date: task.start_date ?? '',
      due_date: task.due_date ?? '',
    })
    setFormOpen(true)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!form.project_id) {
      setError('Seleccioná un proyecto.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await saveTask({
        id: editing?.id,
        project_id: form.project_id,
        title: form.title,
        description: form.description || null,
        priority: form.priority,
        status: form.status,
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      })
      setFormOpen(false)
      if (searchParams.has('new')) {
        const next = new URLSearchParams(searchParams)
        next.delete('new')
        setSearchParams(next, { replace: true })
      }
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo guardar la tarea.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (task: Task) => {
    if (!window.confirm(`¿Eliminar la tarea "${task.title}"?`)) return
    try {
      await deleteTask(task)
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo eliminar la tarea.')
    }
  }

  const changeStatus = async (task: Task, status: TaskStatus) => {
    if (task.status === status) return
    try {
      await saveTask({ ...task, status })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo cambiar el estado.')
    }
  }

  const onDrop = (event: DragEvent<HTMLDivElement>, status: TaskStatus) => {
    const taskId = event.dataTransfer.getData('text/plain')
    const task = tasks.find((item) => item.id === taskId)
    if (task) void changeStatus(task, status)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Tareas</h1><p className="text-sm text-slate-500">Administrá las tareas de tus proyectos</p></div>
        <button type="button" onClick={openCreate} disabled={projects.length === 0} className="flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Plus size={17} /> Nueva</button>
      </div>

      {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-950/40">{error}</div>}
      {projects.length === 0 && !loading && <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30">Creá un proyecto antes de agregar tareas.</div>}

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <select aria-label="Filtrar por proyecto" value={projectFilter} onChange={(event) => setFilter('project', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todos los proyectos</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
        <select aria-label="Filtrar por categoría" value={categoryFilter} onChange={(event) => setFilter('category', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todas las categorías</option>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select aria-label="Filtrar por estado" value={statusFilter} onChange={(event) => setFilter('status', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todos los estados</option>{Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select aria-label="Filtrar por prioridad" value={priorityFilter} onChange={(event) => setFilter('priority', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todas las prioridades</option>{Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select aria-label="Filtrar por vencimiento" value={overdueFilter ? 'true' : ''} onChange={(event) => setFilter('overdue', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todos los vencimientos</option><option value="true">Solo vencidas</option></select>
        <select aria-label="Ordenar tareas" value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="due_date">Orden: vencimiento</option><option value="priority">Orden: prioridad</option><option value="created_at">Orden: creación</option></select>
        <div className="ml-auto flex rounded-lg border border-slate-300 p-1 dark:border-slate-700">
          <button type="button" onClick={() => setView('list')} className={`rounded px-3 text-sm ${view === 'list' ? 'bg-sky-600 text-white' : ''}`}>Lista</button>
          <button type="button" onClick={() => setView('kanban')} className={`rounded px-3 text-sm ${view === 'kanban' ? 'bg-sky-600 text-white' : ''}`}>Kanban</button>
        </div>
      </div>

      {loading ? <p>Cargando...</p> : view === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {filtered.map((task) => (
            <div key={task.id} className="flex items-center gap-3 border-t border-slate-100 p-4 first:border-0 dark:border-slate-800">
              <button type="button" onClick={() => void changeStatus(task, task.status === 'completed' ? 'pending' : 'completed')} className={`h-5 w-5 shrink-0 rounded-full border-2 ${task.status === 'completed' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`} aria-label="Cambiar estado" />
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${task.status === 'completed' ? 'text-slate-400 line-through' : ''}`}>{task.title}</p>
                <p className={`mt-1 text-xs ${isTaskOverdue(task) ? 'text-red-600' : 'text-slate-500'}`}><Link to={`/projects/${task.project_id}`} className="hover:underline">{task.project?.name}</Link> · {formatDate(task.due_date)} · {priorityLabels[task.priority]}</p>
              </div>
              <select aria-label={`Cambiar estado de ${task.title}`} value={task.status} onChange={(event) => void changeStatus(task, event.target.value as TaskStatus)} className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 text-xs dark:border-slate-700">
                {Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button type="button" aria-label={`Editar ${task.title}`} onClick={() => openEdit(task)} className="p-2 text-slate-500"><Pencil size={16} /></button>
              <button type="button" aria-label={`Eliminar ${task.title}`} onClick={() => void remove(task)} className="p-2 text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
          {filtered.length === 0 && <p className="p-8 text-center text-slate-500">No hay tareas que coincidan.</p>}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {(['pending', 'in_progress', 'completed'] as TaskStatus[]).map((status) => (
            <div key={status} onDragOver={(event) => event.preventDefault()} onDrop={(event) => onDrop(event, status)} className="min-h-64 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
              <h2 className="mb-3 px-1 font-bold">{taskStatusLabels[status]}</h2>
              {filtered.filter((task) => task.status === status).map((task) => (
                <div key={task.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', task.id)} className={`mb-3 cursor-grab rounded-lg border bg-white p-3 shadow-sm dark:bg-slate-900 ${isTaskOverdue(task) ? 'border-red-300' : 'border-slate-200 dark:border-slate-800'}`}>
                  <div className="flex justify-between"><p className="font-medium">{task.title}</p><button type="button" aria-label={`Editar ${task.title}`} onClick={() => openEdit(task)} className="text-slate-500"><Pencil size={15} /></button></div>
                  <p className="mt-2 text-xs text-slate-500"><Link to={`/projects/${task.project_id}`} className="hover:underline">{task.project?.name}</Link></p>
                  <p className={`mt-1 text-xs ${isTaskOverdue(task) ? 'text-red-600' : 'text-slate-500'}`}>{formatDate(task.due_date)} · {priorityLabels[task.priority]}</p>
                  <label className="mt-3 block text-xs text-slate-500">Cambiar estado
                    <select aria-label={`Cambiar estado de ${task.title}`} value={task.status} onChange={(event) => void changeStatus(task, event.target.value as TaskStatus)} className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700">
                      {Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={() => void remove(task)} className="mt-2 text-xs text-red-600">Eliminar</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">{editing ? 'Editar tarea' : 'Nueva tarea'}</h2><button type="button" onClick={() => setFormOpen(false)}><X size={20} /></button></div>
            <label className="block text-sm font-medium">Proyecto *</label><select required value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })} className="mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="">Seleccionar proyecto</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>
            <label className="block text-sm font-medium">Título *</label><input required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <label className="block text-sm font-medium">Descripción</label><textarea maxLength={5000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">Prioridad<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as ProjectPriority })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="text-sm font-medium">Estado<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as TaskStatus })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="text-sm font-medium">Inicio<input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
              <label className="text-sm font-medium">Vencimiento<input type="date" value={form.due_date} min={form.start_date || undefined} onChange={(event) => setForm({ ...form, due_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border px-4 py-2">Cancelar</button><button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar'}</button></div>
          </form>
        </div>
      )}
    </div>
  )
}
