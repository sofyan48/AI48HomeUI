// Home returns a stable error code separately from its diagnostic message.
export function isImportCatalogUnavailable(cause: unknown): boolean {
  if (!cause || typeof cause !== 'object') return false
  const error = cause as { statusCode?: unknown; data?: unknown }
  if (error.statusCode !== 502 || !error.data || typeof error.data !== 'object') return false
  return (error.data as { error?: unknown }).error === 'models_dev_fetch_failed'
}
