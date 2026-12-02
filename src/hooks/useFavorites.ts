import { useEffect, useState } from 'react'
import type { BankId } from '../data/banks'
import { loadFavorites, saveFavorites } from '../lib/favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState<BankId[]>([])

  useEffect(() => {
    setFavorites(loadFavorites())
  }, [])

  function toggle(id: BankId) {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      saveFavorites(next)
      return next
    })
  }

  return { favorites, toggle }
}
