import { describe, expect, test } from 'bun:test'
import { ref } from 'vue'
import { useBillingPresentation } from './useBillingPresentation'
import { adminMessages } from '../../locales/admin'
import type { BillingCharge, BillingPresentationOptions } from './types'

function items(price_snapshot: unknown) {
  return useBillingPresentation({
    overview: ref(null), selectedBalance: ref(null),
    selectedCharge: ref({ price_snapshot } as BillingCharge),
    t: ((key: string) => key) as BillingPresentationOptions['t'],
    formatCredits: String, formatNumber: String, formatDateTime: String, balanceTypeLabel: String
  }).snapshotDetailItems.value
}

describe('upstream 7a084419 cache-write audit evidence', () => {
  test('recorded zero write rate means no separate rate, not free cache writes', () => {
    expect(items({ input_price_per_million: 2, cache_write_price_per_million: 0, cache_read_price_per_million: 0 })).toEqual([
      { label: 'billing.snapshot.inputPerMillion', value: '2' },
      { label: 'billing.snapshot.cacheReadPerMillion', value: '0' },
      { label: 'billing.snapshot.cacheWritePerMillion', value: 'billing.snapshot.noSeparateCacheWriteRate' }
    ])
  })
  test('legacy camelCase and JSON snapshots retain the same semantics without mutation', () => {
    const snapshot = { cacheWritePricePerMillion: 0 }
    expect(items(JSON.stringify(snapshot))).toEqual([
      { label: 'billing.snapshot.cacheWritePerMillion', value: 'billing.snapshot.noSeparateCacheWriteRate' }
    ])
    expect(snapshot).toEqual({ cacheWritePricePerMillion: 0 })
  })
  test('missing, null and invalid write prices never become a recorded zero', () => {
    for (const snapshot of [{}, { cache_write_price_per_million: null }, { cache_write_price_per_million: '0' }, null, 'invalid']) {
      expect(items(snapshot).some(item => item.label === 'billing.snapshot.cacheWritePerMillion')).toBe(false)
    }
    expect(items({ cache_write_price_per_million: 2.5 })).toEqual([
      { label: 'billing.snapshot.cacheWritePerMillion', value: '2.5' }
    ])
  })
  test('every supported locale explains the non-separate rate', () => {
    for (const messages of Object.values(adminMessages)) {
      expect(messages['billing.snapshot.noSeparateCacheWriteRate']).toBeTruthy()
    }
  })
})
