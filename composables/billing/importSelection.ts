export type ImportSelectionRow = { row_key: string; action: string }

// A refresh must not silently reselect a row the administrator cleared.
// Newly discovered overwrites always require an explicit selection.
export function resolveImportSelection<T extends ImportSelectionRow>(
  rows: readonly T[],
  previous: readonly string[] | undefined,
  selectable: (row: T) => boolean,
  previousRows?: readonly ImportSelectionRow[]
): string[] {
  const keys = previous === undefined ? null : new Set(previous)
  const previousActions = previousRows && new Map(previousRows.map(row => [row.row_key, row.action]))
  return rows.filter(row => {
    if (!selectable(row) || (keys ? !keys.has(row.row_key) : row.action === 'overwrite')) return false
    // Selecting a create/sync row is not permission to overwrite a manual price
    // if the next server preview changes its action.
    return row.action !== 'overwrite' || !previousActions || previousActions.get(row.row_key) === 'overwrite'
  }).map(row => row.row_key)
}
