import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'

export default function LoginPage() {
  const { user, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo iniciar sesión.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <h1 className="mb-1 text-2xl font-bold">Gestor Integral</h1>
        <p className="mb-6 text-sm text-slate-400">Iniciá sesión para continuar</p>
        {!supabaseConfigured && (
          <div className="mb-4 rounded-lg border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-200">
            Falta configurar <code>VITE_SUPABASE_URL</code> y una clave pública de Supabase.
          </div>
        )}
        {error && <div className="mb-4 rounded-lg bg-red-950 p-3 text-sm text-red-200">{error}</div>}
        <label className="block text-sm font-medium">Correo electrónico</label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
        />
        <label className="block text-sm font-medium">Contraseña</label>
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 mb-6 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
        />
        <button
          type="submit"
          disabled={submitting || !supabaseConfigured}
          className="w-full rounded-lg bg-sky-600 py-2.5 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
    </main>
  )
}

