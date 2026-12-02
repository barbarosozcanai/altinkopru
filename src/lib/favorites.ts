import type { BankId } from '../data/banks'

const KEY = 'altinkopru:favorites'
const NOTIFY_KEY = 'altinkopru:notify'
const THRESHOLD_KEY = 'altinkopru:threshold'

export function loadFavorites(): BankId[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is BankId => typeof x === 'string')
  } catch {
    return []
  }
}

export function saveFavorites(ids: BankId[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids))
}

export function loadNotifyEnabled(): boolean {
  return localStorage.getItem(NOTIFY_KEY) === '1'
}

export function saveNotifyEnabled(on: boolean): void {
  localStorage.setItem(NOTIFY_KEY, on ? '1' : '0')
}

export function loadThreshold(): number {
  const v = Number(localStorage.getItem(THRESHOLD_KEY))
  return Number.isFinite(v) && v > 0 ? v : 50
}

export function saveThreshold(n: number): void {
  localStorage.setItem(THRESHOLD_KEY, String(n))
}
