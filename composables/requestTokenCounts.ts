type TokenCounters = {
  input_tokens?: number
  output_tokens?: number
  reasoning_tokens?: number
  cache_read_tokens?: number
  cache_creation_tokens?: number
  cached_tokens?: number
  total_tokens?: number
}
type RequestTokens = {
  tokens?: TokenCounters
  token_breakdown?: {
    schema_version?: number
    quality?: string
    input?: { total_tokens?: number; cache_read_tokens?: number; cache_write_tokens?: number }
    output?: { total_tokens?: number; reasoning_tokens?: number }
    total_tokens?: number
  }
}

export function requestTokenCounts(event: RequestTokens | null | undefined): TokenCounters {
  const breakdown = event?.token_breakdown
  const input = breakdown?.input
  const output = breakdown?.output
  const counts = [input?.total_tokens, input?.cache_read_tokens, input?.cache_write_tokens, output?.total_tokens, output?.reasoning_tokens, breakdown?.total_tokens]
  // Complete v2 counters are authoritative, including zero reads for cache writes.
  if (breakdown?.schema_version === 2 && breakdown.quality === 'complete' && counts.every(value => typeof value === 'number' && Number.isFinite(value) && value >= 0)) {
    return {
      input_tokens: input!.total_tokens,
      output_tokens: output!.total_tokens,
      reasoning_tokens: output!.reasoning_tokens,
      cache_read_tokens: input!.cache_read_tokens,
      cache_creation_tokens: input!.cache_write_tokens,
      total_tokens: breakdown.total_tokens,
    }
  }
  // Preserve the fork's explicit-zero legacy behavior and older Home payloads.
  return event?.tokens || {}
}
