import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { billingRouteSection } from './routeSection'

test('price management deep links retain fork charge/balance sections and reject malformed query values', () => {
  for (const section of ['prices', 'charges', 'balances', 'overview']) expect(billingRouteSection(section)).toBe(section)
  for (const value of [undefined, null, '', ['prices'], {}, 'unknown']) expect(billingRouteSection(value)).toBe('overview')
  const source = readFileSync(new URL('./useBillingWorkspace.ts', import.meta.url), 'utf8')
  expect(source).toContain('billingRouteSection(route.query.section)')
  expect(source).toContain('organizationScopeFromQuery(route.query)')
})
