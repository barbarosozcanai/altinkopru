export type BankId =
  | 'ziraat'
  | 'isbank'
  | 'garanti'
  | 'akbank'
  | 'yapikredi'
  | 'halkbank'
  | 'vakifbank'
  | 'qnb'
  | 'denizbank'
  | 'kuveytturk'
  | 'enpara'
  | 'ing'
  | 'sekerbank'
  | 'albaraka'
  | 'fibabanka'

export type BankQuote = {
  id: BankId
  name: string
  shortName: string
  /** Bank buys gold from you (TL / gram) */
  buy: number
  /** Bank sells gold to you (TL / gram) */
  sell: number
  updatedAt: string
}

export type TransferFee = {
  from: BankId
  to: BankId
  feeTry: number
  feePct: number
  note?: string
}

/** Sample gram-gold quotes — shaped like live bank feeds. */
export const SAMPLE_QUOTES: BankQuote[] = [
  { id: 'sekerbank', name: 'Şekerbank', shortName: 'Şeker', buy: 5707.12, sell: 5755.21, updatedAt: '2026-11-27T07:15:00+03:00' },
  { id: 'albaraka', name: 'Albaraka Türk', shortName: 'Albaraka', buy: 5711.4, sell: 5817.64, updatedAt: '2026-11-27T07:15:00+03:00' },
  { id: 'fibabanka', name: 'Fibabanka', shortName: 'Fiba', buy: 5828.4, sell: 5830.22, updatedAt: '2026-11-27T07:15:00+03:00' },
  { id: 'akbank', name: 'Akbank', shortName: 'Akbank', buy: 5652.02, sell: 5847.22, updatedAt: '2026-11-27T07:18:00+03:00' },
  { id: 'isbank', name: 'İş Bankası', shortName: 'İş', buy: 5666.34, sell: 5857.63, updatedAt: '2026-11-27T07:18:00+03:00' },
  { id: 'qnb', name: 'QNB', shortName: 'QNB', buy: 5660.22, sell: 5858.59, updatedAt: '2026-11-27T07:16:00+03:00' },
  { id: 'kuveytturk', name: 'Kuveyt Türk', shortName: 'Kuveyt', buy: 5710.95, sell: 5861.44, updatedAt: '2026-11-27T07:17:00+03:00' },
  { id: 'ziraat', name: 'Ziraat Bankası', shortName: 'Ziraat', buy: 5795.1, sell: 5868.17, updatedAt: '2026-11-27T07:20:00+03:00' },
  { id: 'enpara', name: 'Enpara', shortName: 'Enpara', buy: 5732.69, sell: 5869.66, updatedAt: '2026-11-27T07:19:00+03:00' },
  { id: 'denizbank', name: 'DenizBank', shortName: 'Deniz', buy: 5712.77, sell: 5874.64, updatedAt: '2026-11-27T07:16:00+03:00' },
  { id: 'garanti', name: 'Garanti BBVA', shortName: 'Garanti', buy: 5713.95, sell: 5889.89, updatedAt: '2026-11-27T07:20:00+03:00' },
  { id: 'yapikredi', name: 'Yapı Kredi', shortName: 'YK', buy: 5688.1, sell: 5895.4, updatedAt: '2026-11-27T07:18:00+03:00' },
  { id: 'halkbank', name: 'Halkbank', shortName: 'Halk', buy: 5788.55, sell: 5882.3, updatedAt: '2026-11-27T07:14:00+03:00' },
  { id: 'vakifbank', name: 'VakıfBank', shortName: 'Vakıf', buy: 5782.8, sell: 5878.9, updatedAt: '2026-11-27T07:14:00+03:00' },
  { id: 'ing', name: 'ING', shortName: 'ING', buy: 5644.78, sell: 5947.34, updatedAt: '2026-11-27T07:12:00+03:00' },
]

const DEFAULT_FEE = { feeTry: 25, feePct: 0 }

export function transferFee(from: BankId, to: BankId): TransferFee {
  if (from === to) {
    return { from, to, feeTry: 0, feePct: 0, note: 'Aynı banka' }
  }

  const specials: Partial<Record<`${BankId}->${BankId}`, Omit<TransferFee, 'from' | 'to'>>> = {
    'ziraat->halkbank': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'halkbank->ziraat': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'ziraat->vakifbank': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'vakifbank->ziraat': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'halkbank->vakifbank': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'vakifbank->halkbank': { feeTry: 0, feePct: 0, note: 'Kamu bankaları arası ücretsiz (örnek)' },
    'enpara->qnb': { feeTry: 0, feePct: 0, note: 'Aynı grup (örnek)' },
    'qnb->enpara': { feeTry: 0, feePct: 0, note: 'Aynı grup (örnek)' },
    'sekerbank->garanti': { feeTry: 45, feePct: 0.05 },
    'fibabanka->isbank': { feeTry: 35, feePct: 0 },
    'albaraka->kuveytturk': { feeTry: 20, feePct: 0 },
  }

  const key = `${from}->${to}` as `${BankId}->${BankId}`
  const hit = specials[key]
  if (hit) return { from, to, ...hit }
  return { from, to, ...DEFAULT_FEE }
}

export function spreadPct(q: BankQuote): number {
  if (q.buy <= 0) return 0
  return ((q.sell - q.buy) / q.buy) * 100
}
