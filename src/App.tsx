import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { SAMPLE_QUOTES, spreadPct, transferFee, type BankId } from './data/banks'
import { useFavorites } from './hooks/useFavorites'
import { useQuotes } from './hooks/useQuotes'
import {
  loadNotifyEnabled,
  loadThreshold,
  saveNotifyEnabled,
  saveThreshold,
} from './lib/favorites'
import { formatNum, formatPct, formatTimeIstanbul, formatTry } from './lib/format'
import { bestBuy, bestSell, findOpportunities } from './lib/opportunities'

export default function App() {
  const { quotes, source, fetchedAt, loading, reload } = useQuotes()
  const { favorites, toggle } = useFavorites()
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [grams, setGrams] = useState(1)
  const [notifyOn, setNotifyOn] = useState(false)
  const [threshold, setThreshold] = useState(50)
  const [feeFrom, setFeeFrom] = useState<BankId>('sekerbank')
  const [feeTo, setFeeTo] = useState<BankId>('fibabanka')
  const [lastNotified, setLastNotified] = useState('')

  useEffect(() => {
    setNotifyOn(loadNotifyEnabled())
    setThreshold(loadThreshold())
  }, [])

  const visible = useMemo(() => {
    const list =
      favoritesOnly && favorites.length > 0
        ? quotes.filter((q) => favorites.includes(q.id))
        : quotes
    return [...list].sort((a, b) => a.sell - b.sell)
  }, [quotes, favorites, favoritesOnly])

  const opportunities = useMemo(
    () => findOpportunities(visible.length ? visible : quotes, grams, 1),
    [visible, quotes, grams],
  )

  const topOpps = opportunities.slice(0, 3)
  const cheapest = bestBuy(visible)
  const highestBid = bestSell(visible)
  const fee = transferFee(feeFrom, feeTo)

  useEffect(() => {
    if (!notifyOn || topOpps.length === 0) return
    const best = topOpps[0]
    if (best.profit < threshold) return
    if (best.id === lastNotified) return
    if (typeof Notification === 'undefined') return

    const fire = () => {
      new Notification('AltınKöprü fırsat', {
        body: `${best.buyFrom.shortName} → ${best.sellTo.shortName}: +${formatTry(best.profit)} / ${best.grams}g`,
        tag: best.id,
      })
      setLastNotified(best.id)
    }

    if (Notification.permission === 'granted') fire()
    else if (Notification.permission !== 'denied') {
      void Notification.requestPermission().then((p) => {
        if (p === 'granted') fire()
      })
    }
  }, [notifyOn, topOpps, threshold, lastNotified])

  async function enableNotifications(next: boolean) {
    setNotifyOn(next)
    saveNotifyEnabled(next)
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-visual" aria-hidden="true" />
        <div className="app-shell hero-inner">
          <div className="hero-content">
            <p className="brand">
              Altın<span>Köprü</span>
            </p>
            <h2>Bankalar arası gram altın makasını tek bakışta görün.</h2>
            <p className="hero-lead">
              Alış-satış fiyatlarını karşılaştırın, transfer ücretlerini hesaplayın, fırsat
              doğduğunda haber alın.
            </p>
            <div className="cta-row">
              <a className="btn btn-primary" href="#fiyatlar">
                Fiyatları karşılaştır
              </a>
              <a className="btn btn-ghost" href="#firsatlar">
                Fırsatları gör
              </a>
            </div>
            {source === 'sample' && (
              <span className="sample-banner">
                Örnek veri — canlı banka API’si bağlanınca güncellenir
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="app-shell">
        <section id="firsatlar">
          <div className="section-head">
            <div>
              <h3>Fırsatlar</h3>
              <p>
                Ucuz satan bankadan alıp, yüksek alan bankaya transfer edip bozdurma senaryosu —
                ücretler düşülmüş net kazanç.
              </p>
            </div>
            <div className="toolbar">
              <label className="toggle">
                Gram
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={grams}
                  onChange={(e) => setGrams(Math.max(1, Number(e.target.value) || 1))}
                  style={{ width: '4rem', marginLeft: '0.35rem' }}
                />
              </label>
            </div>
          </div>

          <div className="opp-grid">
            {topOpps.length === 0 && (
              <div className="empty-opp">
                Seçili bankalarda şu an ücret sonrası pozitif fırsat yok. Favorilerinizi
                genişletin veya eşiği düşürün.
              </div>
            )}
            {topOpps.map((op) => (
              <article key={op.id} className="opp-card">
                <div>
                  <strong>
                    {op.buyFrom.name} → {op.sellTo.name}
                  </strong>
                  <div className="opp-path">
                    Alış {formatTry(op.buyFrom.sell)} · Transfer {formatTry(op.fee)} · Bozdurma{' '}
                    {formatTry(op.sellTo.buy)} · {op.grams}g
                  </div>
                </div>
                <div className="opp-profit">
                  <span className="amount">+{formatTry(op.profit)}</span>
                  <span className="pct">{formatPct(op.profitPct)}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="notify-panel">
            <label>
              <input
                type="checkbox"
                checked={notifyOn}
                onChange={(e) => void enableNotifications(e.target.checked)}
              />
              Fırsat bildirimi
            </label>
            <label>
              Eşik (₺)
              <input
                type="number"
                min={1}
                value={threshold}
                onChange={(e) => {
                  const n = Math.max(1, Number(e.target.value) || 1)
                  setThreshold(n)
                  saveThreshold(n)
                }}
              />
            </label>
            <span className="meta">Net kazanç eşiği aşınca tarayıcı bildirimi gönderilir.</span>
          </div>
        </section>

        <section id="fiyatlar">
          <div className="section-head">
            <div>
              <h3>Banka fiyatları</h3>
              <p>
                Satış = siz alırsınız · Alış = banka sizden alır. En ucuz satış ve en yüksek alış
                vurgulanır.
              </p>
            </div>
            <div className="toolbar">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={favoritesOnly}
                  onChange={(e) => setFavoritesOnly(e.target.checked)}
                />
                Yalnız favoriler
              </label>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void reload()}
                disabled={loading}
              >
                {loading ? 'Yenileniyor…' : 'Yenile'}
              </button>
              {fetchedAt && (
                <span className="meta">
                  Güncelleme: {formatTimeIstanbul(fetchedAt)} (İstanbul)
                </span>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="prices">
              <thead>
                <tr>
                  <th>Banka</th>
                  <th>Alış (₺/g)</th>
                  <th>Satış (₺/g)</th>
                  <th>Makas</th>
                  <th>Güncelleme</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((q) => {
                  const isBestBuy = cheapest?.id === q.id
                  const isBestSell = highestBid?.id === q.id
                  return (
                    <tr
                      key={q.id}
                      className={[isBestBuy ? 'best-buy' : '', isBestSell ? 'best-sell' : '']
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <td>
                        <div className="bank-cell">
                          <button
                            type="button"
                            className={`star ${favorites.includes(q.id) ? 'on' : ''}`}
                            aria-label={
                              favorites.includes(q.id)
                                ? `${q.name} favoriden çıkar`
                                : `${q.name} favoriye ekle`
                            }
                            onClick={() => toggle(q.id)}
                          >
                            ★
                          </button>
                          {q.name}
                          {isBestBuy && <span className="badge">En ucuz satış</span>}
                          {isBestSell && <span className="badge gold">En yüksek alış</span>}
                        </div>
                      </td>
                      <td className="num">{formatNum(q.buy)}</td>
                      <td className="num">{formatNum(q.sell)}</td>
                      <td className="num">{formatPct(spreadPct(q)).replace('+', '')}</td>
                      <td className="meta">{formatTimeIstanbul(q.updatedAt)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="transfer">
          <div className="section-head">
            <div>
              <h3>Transfer ücretleri</h3>
              <p>
                Bankalar arası gram altın transferi için örnek ücret matrisi. Gerçek ücretler banka
                ürününe göre değişir.
              </p>
            </div>
          </div>

          <div className="fee-controls">
            <label>
              Kaynak{' '}
              <select value={feeFrom} onChange={(e) => setFeeFrom(e.target.value as BankId)}>
                {SAMPLE_QUOTES.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Hedef{' '}
              <select value={feeTo} onChange={(e) => setFeeTo(e.target.value as BankId)}>
                {SAMPLE_QUOTES.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="fee-grid">
            <div className="fee-item">
              <h4>
                {SAMPLE_QUOTES.find((q) => q.id === feeFrom)?.name} →{' '}
                {SAMPLE_QUOTES.find((q) => q.id === feeTo)?.name}
              </h4>
              <p>
                {fee.feeTry === 0 && fee.feePct === 0
                  ? 'Ücretsiz transfer'
                  : `Sabit ücret: ${formatTry(fee.feeTry)}${fee.feePct > 0 ? ` + %${formatNum(fee.feePct)}` : ''}`}
                {fee.note ? ` · ${fee.note}` : ''}
              </p>
            </div>
            <button
              type="button"
              className="fee-item fee-item-btn"
              onClick={() => {
                setFeeFrom('ziraat')
                setFeeTo('halkbank')
              }}
            >
              <h4>Örnek: Ziraat → Halkbank</h4>
              <p>Kamu bankaları arası ücretsiz (örnek matris)</p>
            </button>
            <button
              type="button"
              className="fee-item fee-item-btn"
              onClick={() => {
                setFeeFrom('sekerbank')
                setFeeTo('garanti')
              }}
            >
              <h4>Örnek: Şekerbank → Garanti</h4>
              <p>₺45 + %0,05 — ücretli koridor</p>
            </button>
            <div className="fee-item">
              <h4>Nasıl okunur?</h4>
              <p>
                Fırsat motoru alış maliyetinden transfer ücretini düşer; kalan pozitifse bildirim ve
                listedeki kazanç olarak görünür.
              </p>
            </div>
          </div>
        </section>

        <footer className="footer">
          AltınKöprü yatırım tavsiyesi değildir. Fiyatlar ve ücretler işlem öncesi kendi
          bankanızdan teyit edilmelidir.
          {source === 'sample' && (
            <>
              {' '}
              Şu an örnek veri gösteriliyor; canlı kaynak için NosyAPI veya banka siteleri
              bağlanabilir.
            </>
          )}
        </footer>
      </div>
    </div>
  )
}
