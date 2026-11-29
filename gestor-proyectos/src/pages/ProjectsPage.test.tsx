// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getProject, listActivity } from '../lib/repositories'
import type { Project } from '../lib/types'
import ProjectsPage from './ProjectsPage'

vi.mock('../lib/repositories', () => ({
  deleteProject: vi.fn(),
  getProject: vi.fn(),
  listActivity: vi.fn(),
  listProjects: vi.fn(),
  saveProject: vi.fn(),
}))

const project: Project = {
  id: 'project-id',
  owner_id: 'owner-id',
  name: 'Proyecto de prueba',
  description: 'Descripción',
  category: 'academic',
  priority: 'medium',
  status: 'active',
  start_date: null,
  end_date: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  tasks: [],
}

describe('ProjectsPage project detail', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getProject).mockResolvedValue(project)
    vi.mocked(listActivity).mockResolvedValue([])
  })

  afterEach(() => {
    cleanup()
  })

  it('opens the edit form from the project detail', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/projects/project-id']}>
        <Routes>
          <Route path="/projects/:projectId" element={<ProjectsPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: project.name })
    await user.click(screen.getByRole('button', { name: 'Editar proyecto' }))

    expect(await screen.findByRole('heading', { name: 'Editar proyecto' })).toBeTruthy()
    expect(screen.getByDisplayValue(project.name)).toBeTruthy()
  })
})
