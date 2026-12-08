import { expect, test } from 'bun:test'
import { flattenV8Groups, v8GroupsFromEntries } from './v8Groups'
import type { ProviderCategory } from './types'
const category: ProviderCategory = { value: 'gemini-api-key', path: '/config/api-keys/gemini', template: { models: [] } }
test('null key exclusions inherit group rules', () => {
  const entries = flattenV8Groups([{ 'excluded-models': ['*'], keys: [{ id: 'key', 'excluded-models': null }] }], category)
  expect(entries[0]!['excluded-models']).toEqual(['*'])
})
test('editing key exclusions preserves group and sibling inheritance', () => {
  const entries = flattenV8Groups([{ 'excluded-models': ['*'], keys: [{ id: 'selected' }, { id: 'sibling' }] }], category)
  entries[0]!['excluded-models'] = []
  const result = v8GroupsFromEntries(entries, category)
  expect(result[0]!['excluded-models']).toEqual(['*'])
  expect(result[0]!.keys![1]!['excluded-models']).toBeUndefined()
})
