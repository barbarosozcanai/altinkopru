import { type BankId, type BankQuote, transferFee } from '../data/banks'

export type Opportunity = {
  id: string
  buyFrom: BankQuote
  sellTo: BankQuote
  grams: number
  cost: number
  proceeds: number
  fee: number
  profit: number
  profitPct: number
}

export function feeForGrams(
  from: BankId,
  to: BankId,
  grams: number,
  goldValueTry: number,
): number {
  const t = transferFee(from, to)
  return t.feeTry * Math.max(1, Math.ceil(grams)) + (goldValueTry * t.feePct) / 100
}

/** Buy at A's sell price, transfer to B, sell at B's buy price. */
export function findOpportunities(
  quotes: BankQuote[],
  grams = 1,
  minProfitTry = 1,
): Opportunity[] {
  const out: Opportunity[] = []

  for (const buyFrom of quotes) {
    for (const sellTo of quotes) {
      if (buyFrom.id === sellTo.id) continue

      const cost = buyFrom.sell * grams
      const proceeds = sellTo.buy * grams
      const fee = feeForGrams(buyFrom.id, sellTo.id, grams, cost)
      const profit = proceeds - cost - fee
      if (profit < minProfitTry) continue

      out.push({
        id: `${buyFrom.id}->${sellTo.id}@${grams}`,
        buyFrom,
        sellTo,
        grams,
        cost,
        proceeds,
        fee,
        profit,
        profitPct: (profit / cost) * 100,
      })
    }
  }

  return out.sort((a, b) => b.profit - a.profit)
}

export function bestBuy(quotes: BankQuote[]): BankQuote | undefined {
  return [...quotes].sort((a, b) => a.sell - b.sell)[0]
}

export function bestSell(quotes: BankQuote[]): BankQuote | undefined {
  return [...quotes].sort((a, b) => b.buy - a.buy)[0]
}
