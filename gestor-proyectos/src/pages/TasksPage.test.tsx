// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listProjects, listTasks, saveTask } from '../lib/repositories'
import type { Project, Task } from '../lib/types'
import TasksPage from './TasksPage'

vi.mock('../lib/repositories', () => ({
  deleteTask: vi.fn(),
  listProjects: vi.fn(),
  listTasks: vi.fn(),
  saveTask: vi.fn(),
}))

const project: Project = {
  id: 'project-id',
  owner_id: 'owner-id',
  name: 'Proyecto de prueba',
  description: null,
  category: 'academic',
  priority: 'medium',
  status: 'active',
  start_date: null,
  end_date: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

const task: Task = {
  id: 'task-id',
  project_id: project.id,
  owner_id: project.owner_id,
  title: 'Tarea de prueba',
  description: null,
  priority: 'medium',
  status: 'in_progress',
  start_date: null,
  due_date: null,
  completed_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  project: { id: project.id, name: project.name },
}

describe('TasksPage Kanban', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(listProjects).mockResolvedValue([project])
    vi.mocked(listTasks).mockResolvedValue([task])
    vi.mocked(saveTask).mockResolvedValue({ ...task, status: 'pending' })
  })

  afterEach(() => {
    cleanup()
  })

  it('moves a task to the dropped column using the standard drag data format', async () => {
    render(<MemoryRouter><TasksPage /></MemoryRouter>)
    await screen.findByText(task.title)
    fireEvent.click(screen.getByRole('button', { name: 'Kanban' }))

    const card = screen.getByText(task.title).closest('[draggable="true"]')
    const pendingColumn = screen.getByRole('heading', { name: 'Pendiente' }).parentElement
    const values = new Map<string, string>()
    const dataTransfer = {
      setData: (type: string, value: string) => values.set(type, value),
      getData: (type: string) => values.get(type) ?? '',
    }

    if (!card || !pendingColumn) throw new Error('Kanban card and pending column should be rendered.')
    fireEvent.dragStart(card, { dataTransfer })
    fireEvent.dragOver(pendingColumn, { dataTransfer })
    fireEvent.drop(pendingColumn, { dataTransfer })

    await waitFor(() => {
      expect(saveTask).toHaveBeenCalledWith(expect.objectContaining({
        id: task.id,
        status: 'pending',
      }))
    })
  })
})
