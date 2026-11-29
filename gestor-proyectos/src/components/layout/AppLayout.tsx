import { type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { BarChart3, FolderKanban, LogOut, Moon, Settings, Sun, ListTodo } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/projects', label: 'Proyectos', icon: FolderKanban },
  { to: '/tasks', label: 'Tareas', icon: ListTodo },
  { to: '/settings', label: 'Configuración', icon: Settings },
]

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth()
  const { dark, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:flex md:flex-col">
        <div className="mb-8 px-3 py-2">
          <p className="text-lg font-bold">Gestor Integral</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Proyectos y tareas</p>
        </div>
        <nav className="flex-1 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-sky-100 font-semibold text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={toggleTheme}
          className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          Tema {dark ? 'claro' : 'oscuro'}
        </button>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </aside>

      <main className="pb-20 md:ml-64 md:pb-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 md:px-8">
          <p className="font-semibold md:text-lg">Gestor Integral</p>
          <p className="max-w-48 truncate text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        </header>
        <div className="mx-auto max-w-7xl p-4 md:p-8">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2 dark:border-slate-800 dark:bg-slate-900 md:hidden">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-lg py-1 text-[11px] ${
                isActive ? 'text-sky-700 dark:text-sky-300' : 'text-slate-500'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

