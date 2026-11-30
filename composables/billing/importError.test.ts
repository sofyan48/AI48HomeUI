import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { isImportCatalogUnavailable } from './importError'

test('recognizes Home catalog fetch failures without exposing diagnostic messages', () => {
  expect(isImportCatalogUnavailable({ statusCode: 502, data: { error: 'models_dev_fetch_failed', message: 'private catalog URL' } })).toBe(true)
})
test('does not misclassify other gateway errors or unsupported deployments', () => {
  for (const cause of [null, 'models_dev_fetch_failed', {}, { statusCode: 502 }, { statusCode: 502, data: 'models_dev_fetch_failed' }, { statusCode: 500, data: { error: 'models_dev_fetch_failed' } }, { statusCode: 502, data: { error: 'billing_import_preview_failed' } }, { statusCode: 404 }]) {
    expect(isImportCatalogUnavailable(cause)).toBe(false)
  }
})
test('preview localizes catalog failures while retaining unsupported endpoint fallback', () => {
  const source = readFileSync(new URL('./useBillingPriceImport.ts', import.meta.url), 'utf8')
  expect(source).toContain("isImportCatalogUnavailable(cause) ? t('billing.import.err.catalog')")
  expect(source).toContain('[404, 405, 501].includes(cause?.statusCode)')
})
