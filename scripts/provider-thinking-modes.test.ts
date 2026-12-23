import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { ref } from 'vue'
import { normalizeThinkingModes } from '../composables/upstream-providers/thinkingModes'
import { useProviderEditorState } from '../composables/upstream-providers/useProviderEditorState'
import { useProviderPayload } from '../composables/upstream-providers/useProviderPayload'
import type { ProviderEntry, ProviderRoute, Translate } from '../composables/upstream-providers/types'

describe('independent provider thinking modes', () => {
  test('normalizes edited modes without restricting future values', () => {
    expect(normalizeThinkingModes(' Ultra, persistent\nULTRA, future-mode, ')).toEqual(['ultra', 'persistent', 'future-mode'])
    expect(normalizeThinkingModes([' Ultra ', 42, null, 'ULTRA', 'persistent'])).toEqual(['ultra', 'persistent'])
    expect(normalizeThinkingModes('')).toEqual([])
  })

  test('real guided payload preserves levels, budgets, unknown fields and explicit clearing', () => {
    const t = ((key: string) => key) as Translate
    const selectedProviderRoute = ref<ProviderRoute>('gemini-api-key')
    const editor = useProviderEditorState({ t, selectedProviderRoute })
    editor.providerEditorMode.value = 'edit'
    const entry: ProviderEntry = { models: [{ name: 'gemini-test', thinking: {
      levels: ['high'], modes: ['future-mode'], min: 0, max: 2048, 'zero-allowed': false, future: { keep: true }
    } }] }
    const payload = useProviderPayload({ t, selectedProviderRoute, editor,
      providerEntries: ref([entry]), clearDiscoveryResults() {}, testError: ref(''), testSuccess: ref(false) })
    payload.loadGuidedEntry(entry)
    expect(payload.guidedEntry()?.models[0]?.thinking).toEqual(entry.models![0]!.thinking)
    editor.providerForm.value.models[0]!.thinking!.modes = normalizeThinkingModes(' Ultra, persistent, ultra ')
    const saved = payload.guidedEntry()!
    expect(saved.models[0]!.thinking).toEqual({ ...entry.models![0]!.thinking, modes: ['ultra', 'persistent'] })
    expect(entry.models![0]!.thinking!.modes).toEqual(['future-mode'])
    editor.providerForm.value.models[0]!.thinking!.modes = []
    expect(payload.guidedEntry()?.models[0]?.thinking).toEqual({ ...entry.models![0]!.thinking, modes: [] })
    editor.providerForm.value.models[0]!.thinking = undefined
    expect(payload.guidedEntry()?.models[0]?.thinking).toBeUndefined()
  })

  test('editor binds modes independently and warns about backend support', () => {
    const source = readFileSync(new URL('../components/admin/upstream-providers/editor/ProvidersModelsSection.vue', import.meta.url), 'utf8')
    expect(source).toContain('model.thinking.modes = normalizeThinkingModes($event)')
    expect(source).toContain('model.thinking.levels = splitModelList($event)')
    expect(source).toContain("t('upstream.providers.thinkingModesHint')")
  })
})
