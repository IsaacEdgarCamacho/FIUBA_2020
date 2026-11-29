import { describe, expect, it } from 'vitest'
import { calculateProjectProgress } from './progress'
import type { Task } from './types'

function task(status: Task['status']): Task {
  return {
    id: crypto.randomUUID(),
    project_id: 'project',
    owner_id: 'owner',
    title: 'Tarea',
    description: null,
    priority: 'medium',
    status,
    start_date: null,
    due_date: null,
    completed_at: null,
    created_at: '',
    updated_at: '',
  }
}

describe('calculateProjectProgress', () => {
  it('returns zero for projects without tasks', () => {
    expect(calculateProjectProgress([])).toBe(0)
  })

  it('calculates completed tasks as a percentage', () => {
    expect(calculateProjectProgress([
      task('completed'),
      task('pending'),
      task('in_progress'),
    ])).toBe(33)
  })

  it('returns 100 for all completed tasks', () => {
    expect(calculateProjectProgress([task('completed'), task('completed')])).toBe(100)
  })
})
