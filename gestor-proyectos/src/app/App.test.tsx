// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { useAuth } from '../lib/auth'
import { listActivity, listProjects, listTasks } from '../lib/repositories'
import { ThemeProvider } from '../lib/theme'
import type { Project } from '../lib/types'
import App from './App'

vi.mock('../lib/auth', () => ({ useAuth: vi.fn() }))
vi.mock('../lib/repositories', () => ({
  deleteProject: vi.fn(),
  deleteTask: vi.fn(),
  getProject: vi.fn(),
  listActivity: vi.fn(),
  listProjects: vi.fn(),
  listTasks: vi.fn(),
  saveProject: vi.fn(),
  saveTask: vi.fn(),
}))

const makeUser = (id: string): User => ({
  id,
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
  email: `${id}@example.test`,
})

const makeProject = (id: string, name: string): Project => ({
  id,
  owner_id: id,
  name,
  description: null,
  category: 'academic',
  priority: 'medium',
  status: 'active',
  start_date: null,
  end_date: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  tasks: [],
})

const authState = (id: string) => ({
  user: makeUser(id),
  session: null,
  loading: false,
  signIn: async () => {},
  signOut: async () => {},
})

describe('authenticated user transitions', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(listTasks).mockResolvedValue([])
    vi.mocked(listActivity).mockResolvedValue([])
  })

  afterEach(() => {
    cleanup()
  })

  it('clears user A data and reloads the dashboard when the session changes to user B', async () => {
    const projectA = makeProject('user-a-project', 'Project A')
    const projectB = makeProject('user-b-project', 'Project B')
    vi.mocked(useAuth).mockReturnValue(authState('user-a'))
    vi.mocked(listProjects).mockResolvedValue([projectA])

    const app = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <ThemeProvider><App /></ThemeProvider>
      </MemoryRouter>,
    )
    expect(await screen.findByText(projectA.name)).toBeTruthy()

    vi.mocked(useAuth).mockReturnValue(authState('user-b'))
    vi.mocked(listProjects).mockResolvedValue([projectB])
    app.rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <ThemeProvider><App /></ThemeProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText(projectB.name)).toBeTruthy()
    expect(screen.queryByText(projectA.name)).toBeNull()
  })
})
