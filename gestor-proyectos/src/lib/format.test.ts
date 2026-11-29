import { afterEach, describe, expect, it, vi } from 'vitest'
import { isTaskOverdue } from './format'

describe('isTaskOverdue', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('uses the Argentina calendar date and excludes completed tasks', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-29T15:00:00.000Z'))

    expect(isTaskOverdue({ status: 'pending', due_date: '2026-11-28' })).toBe(true)
    expect(isTaskOverdue({ status: 'in_progress', due_date: '2026-11-29' })).toBe(false)
    expect(isTaskOverdue({ status: 'completed', due_date: '2026-11-28' })).toBe(false)
  })
})
