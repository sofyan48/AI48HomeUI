import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { requestTokenCounts } from '../composables/requestTokenCounts'
import { requestCacheRate } from '../composables/requestTelemetry'

const tokens = { input_tokens: 100, output_tokens: 90, total_tokens: 190, cached_tokens: 80, cache_read_tokens: 0, cache_creation_tokens: 80 }
function event(reads = 0, writes = 80) {
  return { tokens, token_breakdown: { schema_version: 2, quality: 'complete', input: { total_tokens: 100, cache_read_tokens: reads, cache_write_tokens: writes }, output: { total_tokens: 20, reasoning_tokens: 5 }, total_tokens: 120 } }
}
test('complete v2 counts override legacy write/read ambiguity and stale totals', () => {
  expect(requestTokenCounts(event())).toEqual({ input_tokens: 100, output_tokens: 20, reasoning_tokens: 5, cache_read_tokens: 0, cache_creation_tokens: 80, total_tokens: 120 })
  expect(requestCacheRate(event())).toBe('')
  expect(requestCacheRate(event(80, 0))).toBe('80%')
  expect(requestTokenCounts(event(80, 0)).cache_creation_tokens).toBe(0)
})
test('legacy explicit zero, absent counters, partial and malformed breakdowns retain fork behavior', () => {
  expect(requestCacheRate({ tokens })).toBe('')
  expect(requestCacheRate({ tokens: { input_tokens: 100, cached_tokens: 80 } })).toBe('80%')
  for (const quality of ['partial', 'inconsistent', 'unknown']) {
    expect(requestTokenCounts({ ...event(), token_breakdown: { ...event().token_breakdown, quality } })).toBe(tokens)
  }
  for (const count of [undefined, NaN, Infinity, -1]) {
    const malformed = event()
    malformed.token_breakdown.input.cache_read_tokens = count as number
    expect(requestTokenCounts(malformed)).toBe(tokens)
  }
  expect(requestTokenCounts({ ...event(), token_breakdown: { ...event().token_breakdown, schema_version: 3 } })).toBe(tokens)
  expect(requestTokenCounts(null)).toEqual({})
})
test('Vue request rows render the same canonical counters used by the cache badge', () => {
  const source = readFileSync('components/admin/usage/RequestRecords.vue', 'utf8')
  for (const field of ['input_tokens', 'output_tokens', 'total_tokens']) expect(source).toContain(`requestTokenCounts(rowValue(row)).${field}`)
  expect(source).not.toContain('rowValue(row).tokens?.')
})
