# AltınKöprü

Türkiye bankalarında gram altın alış-satış fiyatlarını karşılaştırır, bankalar arası transfer ücretlerini hesaplar ve fırsat doğduğunda bildirim gösterir.

## Özellikler

- Banka bazlı gram altın alış / satış karşılaştırması
- Favori banka filtresi (yerel kayıt)
- Transfer ücreti hesaplama
- Al → transfer et → bozdur fırsat motoru
- Tarayıcı bildirimleri (eşik üstü net kazanç)

## Geliştirme

```bash
npm install
npm run dev
```

## Veri kaynağı

Şu an örnek veri kullanılıyor. Canlı banka kurları için NosyAPI (`bank-exchange-rates`, `XAU`) veya benzer bir aggregator bağlanabilir. Ücretli API anahtarları tarayıcıya konmamalı; sunucu tarafı proxy tercih edilmeli.

## Not

Yatırım tavsiyesi değildir. İşlem öncesi fiyat ve ücretleri bankanızdan teyit edin.
