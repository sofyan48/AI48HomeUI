import type { BillingSection } from './types'

/** Retain fork charge/balance links and allow direct entry into price management. */
export function billingRouteSection(value: unknown): BillingSection {
  return value === 'charges' || value === 'balances' || value === 'prices' ? value : 'overview'
}
