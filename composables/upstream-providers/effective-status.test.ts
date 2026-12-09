import { expect, test } from 'bun:test'
import { flattenV8Groups, v8GroupsFromEntries } from './v8Groups'
import type { ProviderCategory } from './types'

const category: ProviderCategory = { value: 'gemini-api-key', path: '/config/api-keys/gemini', template: { models: [] } }

test('native row status reflects effective wildcard exclusions without disabling siblings on save', () => {
  const groups = [{ 'excluded-models': ['hidden-*'], keys: [
    { id: 'blocked', 'excluded-models': [' * ', 'hidden-*'] },
    { id: 'enabled', 'excluded-models': [] }, { id: 'inherited' }
  ] }]
  const entries = flattenV8Groups(groups, category)
  expect(entries.map(entry => entry.disabled)).toEqual([true, false, false])
  const saved = v8GroupsFromEntries(entries, category)
  expect(saved[0]!.disabled).toBeUndefined()
  expect(saved[0]!['excluded-models']).toEqual(['hidden-*'])
  expect(flattenV8Groups(saved, category).map(entry => entry.disabled)).toEqual([true, false, false])
})

test('fork group-level disable survives key overrides and round trips', () => {
  const groups = [{ disabled: true, keys: [{ id: 'key', 'excluded-models': [] }] }]
  const entries = flattenV8Groups(groups, category)
  expect(entries[0]!.disabled).toBe(true)
  expect(v8GroupsFromEntries(entries, category)[0]!.disabled).toBe(true)
})
