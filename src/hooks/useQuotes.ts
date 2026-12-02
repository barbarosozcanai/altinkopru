import { useEffect, useState } from 'react'
import type { BankQuote } from '../data/banks'
import { fetchQuotes } from '../lib/prices'

export function useQuotes(refreshMs = 60_000) {
  const [quotes, setQuotes] = useState<BankQuote[]>([])
  const [source, setSource] = useState<'sample' | 'live'>('sample')
  const [fetchedAt, setFetchedAt] = useState<string>('')
  const [loading, setLoading] = useState(true)

  async function reload() {
    setLoading(true)
    try {
      const res = await fetchQuotes()
      setQuotes(res.quotes)
      setSource(res.source)
      setFetchedAt(res.fetchedAt)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void reload()
    const id = window.setInterval(() => void reload(), refreshMs)
    return () => window.clearInterval(id)
  }, [refreshMs])

  return { quotes, source, fetchedAt, loading, reload }
}
