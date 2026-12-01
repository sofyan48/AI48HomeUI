import type { ProviderCredential } from './types'

// Native credentials inherit group exclusions only when their override is absent or null.
// An explicit empty list enables a key even if its group excludes every model.
export function readProviderKeyExclusions(group: ProviderCredential, key?: ProviderCredential): string[] {
  const rules = key?.['excluded-models'] ?? group['excluded-models']
  return Array.isArray(rules) ? rules.filter((rule): rule is string => typeof rule === 'string') : []
}
