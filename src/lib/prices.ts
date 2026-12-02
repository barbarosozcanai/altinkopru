import { SAMPLE_QUOTES, type BankQuote } from '../data/banks'

/**
 * Price source adapter.
 * Live bank feeds typically come from aggregators such as NosyAPI.
 * Until a server-side key is bound, we serve labeled sample data.
 */
export async function fetchQuotes(): Promise<{
  quotes: BankQuote[]
  source: 'sample' | 'live'
  fetchedAt: string
}> {
  const key = import.meta.env.VITE_NOSYAPI_KEY as string | undefined
  if (key) {
    // Placeholder for live client — keep sample fallback until wired.
  }

  const quotes = SAMPLE_QUOTES.map((q) => {
    const wobble = 1 + Math.sin(Date.now() / 60000 + q.buy) * 0.0004
    return {
      ...q,
      buy: Math.round(q.buy * wobble * 100) / 100,
      sell: Math.round(q.sell * wobble * 100) / 100,
      updatedAt: new Date().toISOString(),
    }
  })

  return {
    quotes,
    source: 'sample',
    fetchedAt: new Date().toISOString(),
  }
}
