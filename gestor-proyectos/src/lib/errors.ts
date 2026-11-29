export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message

  if (typeof error === 'object' && error !== null) {
    const fields = error as Record<string, unknown>
    const code = typeof fields.code === 'string' ? `[${fields.code}]` : ''
    const message = typeof fields.message === 'string' ? fields.message : ''
    const details = typeof fields.details === 'string' ? fields.details : ''
    const hint = typeof fields.hint === 'string' ? fields.hint : ''
    const description = [code, message, details, hint].filter(Boolean).join(' — ')
    if (description) return description
  }

  return typeof error === 'string' ? error : 'Error desconocido.'
}
