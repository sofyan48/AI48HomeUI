// Modes are independent of reasoning levels and budgets; retain unknown future modes.
export function normalizeThinkingModes(value: unknown): string[] {
  const entries = Array.isArray(value) ? value : String(value ?? '').split(/[,\n]/)
  return [...new Set(entries.filter((item): item is string => typeof item === 'string')
    .map(item => item.trim().toLowerCase()).filter(Boolean))]
}
