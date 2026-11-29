import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { deleteProject, getProject, listActivity, listProjects, saveProject } from '../lib/repositories'
import type { ActivityLog, Project, ProjectCategory, ProjectPriority, ProjectStatus } from '../lib/types'
import { categoryLabels, formatDate, formatDateTime, priorityLabels, projectStatusLabels, taskStatusLabels } from '../lib/format'
import { calculateProjectProgress } from '../lib/progress'

const emptyProject = {
  name: '',
  description: '',
  category: 'technology' as ProjectCategory,
  priority: 'medium' as ProjectPriority,
  status: 'pending' as ProjectStatus,
  start_date: '',
  end_date: '',
}

export default function ProjectsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [projects, setProjects] = useState<Project[]>([])
  const [project, setProject] = useState<Project | null>(null)
  const [history, setHistory] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(emptyProject)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const category = searchParams.get('category') ?? ''
  const status = searchParams.get('status') ?? ''
  const priority = searchParams.get('priority') ?? ''

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      if (projectId) {
        const [nextProject, nextHistory] = await Promise.all([
          getProject(projectId),
          listActivity(50, projectId),
        ])
        setProject(nextProject)
        setHistory(nextHistory)
      } else {
        setProjects(await listProjects())
        setHistory([])
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudieron cargar los proyectos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const request = projectId
      ? Promise.all([getProject(projectId), listActivity(50, projectId)])
      : listProjects()
    void Promise.resolve(request).then((result) => {
      if (projectId) {
        const [nextProject, nextHistory] = result as [Project | null, ActivityLog[]]
        setProject(nextProject)
        setHistory(nextHistory)
      } else {
        setProjects(result as Project[])
        setProject(null)
        setHistory([])
      }
      setLoading(false)
    }).catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : 'No se pudieron cargar los proyectos.')
      setLoading(false)
    })
  }, [projectId])

  const filtered = useMemo(() => projects.filter((item) =>
    (!search || item.name.toLowerCase().includes(search.toLowerCase())) &&
    (!category || item.category === category) &&
    (!status || item.status === status) &&
    (!priority || item.priority === priority),
  ), [projects, search, category, status, priority])

  const openCreate = () => {
    setProject(null)
    setForm(emptyProject)
    setFormOpen(true)
  }

  const openEdit = (item: Project) => {
    setForm({
      name: item.name,
      description: item.description ?? '',
      category: item.category,
      priority: item.priority,
      status: item.status,
      start_date: item.start_date ?? '',
      end_date: item.end_date ?? '',
    })
    setFormOpen(true)
  }

  const submitForm = async (event: FormEvent) => {
    event.preventDefault()
    if (project?.status === 'completed' && form.status !== 'active' && form.status !== 'paused') {
      setError('Reactiva el proyecto antes de modificarlo.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await saveProject({
        id: project?.id,
        name: form.name,
        description: form.description || null,
        category: form.category,
        priority: form.priority,
        status: form.status,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      })
      setFormOpen(false)
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo guardar el proyecto.')
    } finally {
      setSaving(false)
    }
  }

  const removeProject = async (item: Project) => {
    const taskCount = item.tasks?.length ?? 0
    if (!window.confirm(`¿Eliminar "${item.name}"?\nTambién se eliminarán ${taskCount} tarea(s) asociadas y su historial.`)) return
    try {
      await deleteProject(item.id)
      await refresh()
      if (projectId) navigate('/projects')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo eliminar el proyecto.')
    }
  }

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const projectForm = formOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <form onSubmit={submitForm} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-2xl dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">{project ? 'Editar proyecto' : 'Nuevo proyecto'}</h2><button type="button" onClick={() => setFormOpen(false)}><X size={20} /></button></div>
        <label className="block text-sm font-medium">Nombre *</label><input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
        <label className="block text-sm font-medium">Descripción</label><textarea maxLength={5000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">Categoría *<select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ProjectCategory })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="text-sm font-medium">Prioridad *<select required value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as ProjectPriority })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="text-sm font-medium">Estado *<select required value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as ProjectStatus })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{Object.entries(projectStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="text-sm font-medium">Inicio<input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
          <label className="text-sm font-medium sm:col-span-2">Finalización<input type="date" value={form.end_date} min={form.start_date || undefined} onChange={(event) => setForm({ ...form, end_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
        </div>
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border px-4 py-2">Cancelar</button><button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar'}</button></div>
      </form>
    </div>
  )

  if (projectId) {
    if (loading) return <p>Cargando proyecto...</p>
    if (!project) return (
      <div className="rounded-xl border border-slate-200 p-6 text-slate-500 dark:border-slate-800">
        {error || 'Proyecto no encontrado.'}
      </div>
    )
    const projectTasks = project.tasks ?? []
    const completed = projectTasks.filter((task) => task.status === 'completed').length
    const progress = calculateProjectProgress(projectTasks)

    return (
      <div>
        <button type="button" onClick={() => navigate('/projects')} className="mb-4 flex items-center gap-2 text-sm text-slate-500"><ArrowLeft size={17} /> Proyectos</button>
        {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</div>}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between">
            <div><h1 className="text-2xl font-bold">{project.name}</h1><p className="mt-1 text-sm text-slate-500">{categoryLabels[project.category]} · {projectStatusLabels[project.status]} · {priorityLabels[project.priority]}</p></div>
            {project.status !== 'completed' && <button type="button" aria-label="Editar proyecto" onClick={() => openEdit(project)} className="rounded-lg border px-3 py-2 text-sm"><Pencil size={16} /></button>}
          </div>
          {project.description && <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">{project.description}</p>}
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <p><span className="text-slate-500">Inicio:</span> {formatDate(project.start_date)}</p>
            <p><span className="text-slate-500">Finalización:</span> {formatDate(project.end_date)}</p>
          </div>
          <div className="mt-6">
            <div className="mb-2 flex justify-between text-sm"><span>Progreso</span><span>{progress}%</span></div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-sky-500" style={{ width: `${progress}%` }} /></div>
            <p className="mt-2 text-sm text-slate-500">{completed} de {projectTasks.length} tareas completadas</p>
          </div>
          {project.status === 'completed' && (
            <button type="button" onClick={async () => {
              setError('')
              try {
                await saveProject({ ...project, status: 'active' })
                await refresh()
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : 'No se pudo reactivar el proyecto.')
              }
            }} className="mt-5 rounded-lg border border-sky-600 px-3 py-2 text-sm text-sky-700">Reactivar proyecto</button>
          )}
          {project.status !== 'completed' && (
            <button type="button" aria-label="Eliminar proyecto" onClick={() => void removeProject(project)} className="mt-5 ml-2 rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700"><Trash2 size={16} /></button>
          )}
        </div>
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">Tareas del proyecto</h2>
            {project.status !== 'completed' && (
              <Link to={`/tasks?project=${project.id}&new=1`} className="rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white">Nueva tarea</Link>
            )}
          </div>
          {projectTasks.map((task) => (
            <Link key={task.id} to={`/tasks?project=${project.id}`} className="flex items-center justify-between border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
              <span className="font-medium">{task.title}</span>
              <span className="text-sm text-slate-500">{taskStatusLabels[task.status]} · {formatDate(task.due_date)}</span>
            </Link>
          ))}
          {projectTasks.length === 0 && <p className="text-sm text-slate-500">Este proyecto todavía no tiene tareas.</p>}
        </section>
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Historial del proyecto</h2>
          {history.map((item) => (
            <div key={item.id} className="border-t border-slate-100 py-3 first:border-0 dark:border-slate-800">
              <p className="text-sm">{item.description}</p>
              <p className="mt-1 text-xs text-slate-500">{formatDateTime(item.created_at)}</p>
            </div>
          ))}
          {history.length === 0 && <p className="text-sm text-slate-500">Todavía no hay actividad para este proyecto.</p>}
        </section>
        {projectForm}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Proyectos</h1><p className="text-sm text-slate-500">Administrá tus proyectos</p></div>
        <button type="button" onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white"><Plus size={17} /> Nuevo</button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</div>}
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <label className="relative lg:col-span-2"><Search className="absolute left-3 top-2.5 text-slate-400" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre" className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 dark:border-slate-700 dark:bg-slate-900" /></label>
        <select value={category} onChange={(event) => setFilter('category', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todas las categorías</option>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select value={status} onChange={(event) => setFilter('status', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todos los estados</option>{Object.entries(projectStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select value={priority} onChange={(event) => setFilter('priority', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="">Todas las prioridades</option>{Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </div>

      {loading ? <p>Cargando...</p> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const tasks = item.tasks ?? []
            const completed = tasks.filter((task) => task.status === 'completed').length
            const progress = calculateProjectProgress(tasks)
            return (
              <button key={item.id} type="button" onClick={() => navigate(`/projects/${item.id}`)} className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex justify-between"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">{categoryLabels[item.category]}</span><span className="text-xs text-slate-500">{priorityLabels[item.priority]}</span></div>
                <h2 className="font-bold">{item.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{projectStatusLabels[item.status]} · {formatDate(item.end_date)}</p>
                <div className="mt-4 flex justify-between text-xs"><span>{completed}/{tasks.length} tareas</span><span>{progress}%</span></div>
                <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-sky-500" style={{ width: `${progress}%` }} /></div>
              </button>
            )
          })}
        </div>
      )}
      {!loading && filtered.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">No hay proyectos que coincidan.</div>}

      {projectForm}
    </div>
  )
}
