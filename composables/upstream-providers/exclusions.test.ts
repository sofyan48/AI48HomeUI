import { expect, test } from 'bun:test'
import { flattenV8Groups, v8GroupsFromEntries } from './v8Groups'
import type { ProviderCategory } from './types'

const category: ProviderCategory = { value: 'gemini-api-key', path: '/config/api-keys/gemini', template: { models: [] } }

test('null key exclusions inherit the group while empty overrides stay enabled', () => {
  const entries = flattenV8Groups([{ 'excluded-models': ['*', 'hidden-*'], keys: [
    { id: 'inherited', 'excluded-models': null }, { id: 'enabled', 'excluded-models': [] }, { id: 'absent' }
  ] }], category)
  expect(entries.map(entry => entry['excluded-models'])).toEqual([['*', 'hidden-*'], [], ['*', 'hidden-*']])
})

test('editing one native exclusion override never changes the group or sibling inheritance', () => {
  const groups = [{ 'excluded-models': ['*', 'hidden-*'], 'connection-pool': { enabled: true }, keys: [
    { id: 'selected', weight: 2 }, { id: 'sibling', weight: 5 }
  ] }]
  const entries = flattenV8Groups(groups, category)
  entries[0]!['excluded-models'] = ['hidden-*']
  const result = v8GroupsFromEntries(entries, category)
  expect(result[0]!['excluded-models']).toEqual(['*', 'hidden-*'])
  expect(result[0]!.keys![0]!['excluded-models']).toEqual(['hidden-*'])
  expect(result[0]!.keys![1]!['excluded-models']).toBeUndefined()
  expect(result[0]!.keys![1]!.weight).toBe(5)
  expect(result[0]!['connection-pool']).toEqual({ enabled: true })
  expect(flattenV8Groups(result, category).map(entry => entry['excluded-models'])).toEqual([['hidden-*'], ['*', 'hidden-*']])
})

test('unchanged rules preserve null, absent and explicit empty override representations', () => {
  const entries = flattenV8Groups([{ 'excluded-models': ['*'], keys: [
    { id: 'null', 'excluded-models': null }, { id: 'absent' }, { id: 'empty', 'excluded-models': [] }
  ] }], category)
  const keys = v8GroupsFromEntries(entries, category)[0]!.keys!
  expect(keys[0]!['excluded-models']).toBeNull()
  expect(Object.hasOwn(keys[1]!, 'excluded-models')).toBe(false)
  expect(keys[2]!['excluded-models']).toEqual([])
})
