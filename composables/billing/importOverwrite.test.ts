import { expect, test } from 'bun:test'
import { resolveImportSelection } from './importSelection'

const selectable = (row: { applicable: boolean }) => row.applicable
const row = (row_key: string, action: string, applicable = true) => ({ row_key, action, applicable })

test('refresh revokes a selected create or sync that becomes an overwrite', () => {
  for (const action of ['create', 'update_sync']) {
    expect(resolveImportSelection([row('a', 'overwrite')], ['a'], selectable, [row('a', action)])).toEqual([])
  }
})

test('an explicit overwrite survives refresh but loses permission after action changes', () => {
  expect(resolveImportSelection([row('a', 'overwrite')], ['a'], selectable, [row('a', 'overwrite')])).toEqual(['a'])
  expect(resolveImportSelection([row('a', 'update_sync')], ['a'], selectable, [row('a', 'overwrite')])).toEqual(['a'])
  expect(resolveImportSelection([row('a', 'overwrite')], ['a'], selectable, [row('a', 'update_sync')])).toEqual([])
})

test('retry keys without an earlier preview cannot authorize a new overwrite', () => {
  expect(resolveImportSelection([row('a', 'overwrite'), row('b', 'create')], ['a', 'b'], selectable, [])).toEqual(['b'])
})

test('refresh still preserves cleared choices and rejects unavailable rows', () => {
  expect(resolveImportSelection([row('a', 'overwrite')], [], selectable, [row('a', 'overwrite')])).toEqual([])
  expect(resolveImportSelection([row('a', 'overwrite', false)], ['a'], selectable, [row('a', 'overwrite')])).toEqual([])
})
