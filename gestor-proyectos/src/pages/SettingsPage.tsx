import { useAuth } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'
import { useTheme } from '../lib/theme'

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { dark, toggleTheme } = useTheme()

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Configuración</h1>
      <div className="max-w-2xl space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-bold">Cuenta</h2>
          <p className="mt-2 text-sm text-slate-500">{user?.email}</p>
          <button type="button" onClick={() => void signOut()} className="mt-4 rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700">Cerrar sesión</button>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-bold">Apariencia</h2>
          <label className="mt-3 flex items-center justify-between text-sm">Tema oscuro<button type="button" role="switch" aria-checked={dark} onClick={toggleTheme} className={`relative h-6 w-11 rounded-full ${dark ? 'bg-sky-600' : 'bg-slate-300'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${dark ? 'left-6' : 'left-1'}`} /></button></label>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-bold">Integración</h2>
          <p className={`mt-2 text-sm ${supabaseConfigured ? 'text-emerald-600' : 'text-amber-600'}`}>{supabaseConfigured ? 'Supabase configurado.' : 'Supabase todavía no está configurado.'}</p>
        </section>
      </div>
    </div>
  )
}
