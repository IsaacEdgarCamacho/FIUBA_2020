// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listActivity, listProjects, listTasks } from '../lib/repositories'
import DashboardPage from './DashboardPage'

vi.mock('../lib/repositories', () => ({
  listActivity: vi.fn(),
  listProjects: vi.fn(),
  listTasks: vi.fn(),
}))

describe('DashboardPage data loading', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders empty states when all Supabase tables are empty', async () => {
    vi.mocked(listProjects).mockResolvedValue([])
    vi.mocked(listTasks).mockResolvedValue([])
    vi.mocked(listActivity).mockResolvedValue([])

    render(<MemoryRouter><DashboardPage /></MemoryRouter>)

    expect(await screen.findByText('No hay proyectos.')).toBeTruthy()
    expect(screen.getByText('No hay tareas próximas.')).toBeTruthy()
    expect(screen.getByText('No hay tareas vencidas.')).toBeTruthy()
    expect(screen.getByText('Todavía no hay actividad.')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows a loading state instead of empty metrics while queries are pending', () => {
    const pending = new Promise<never>(() => {})
    vi.mocked(listProjects).mockReturnValue(pending)
    vi.mocked(listTasks).mockReturnValue(pending)
    vi.mocked(listActivity).mockReturnValue(pending)

    render(<MemoryRouter><DashboardPage /></MemoryRouter>)

    expect(screen.getByRole('status').textContent).toContain('Cargando datos')
    expect(screen.queryByText('Proyectos totales')).toBeNull()
  })

  it('shows the failing query while rendering results from successful queries', async () => {
    vi.mocked(listProjects).mockRejectedValue({
      code: '42501',
      message: 'permission denied for table projects',
      hint: 'Grant SELECT on public.projects to authenticated.',
    })
    vi.mocked(listTasks).mockResolvedValue([])
    vi.mocked(listActivity).mockResolvedValue([])

    render(<MemoryRouter><DashboardPage /></MemoryRouter>)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Proyectos:')
    expect(alert.textContent).toContain('42501')
    expect(alert.textContent).toContain('permission denied for table projects')
    expect(screen.getByText('Todavía no hay actividad.')).toBeTruthy()
  })
})
