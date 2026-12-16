'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { formatMoneyMinor } from '../../lib/format-money';

import { isCheckoutQuote, type CheckoutQuote } from '../../lib/checkout';

const BLOCKER_LABELS: Record<string, string> = {
  catalog: 'Ürün kataloğu ve fiyat doğrulaması',
  inventory: 'Stok doğrulaması',
  shipping: 'Kargo fiyatlandırma ve gönderi altyapısı',
  tax: 'Vergi hesaplama ve ülke kuralları',
  payment: 'Ödeme sağlayıcısı ve doğrulanmış ödeme akışı',
};

export function CheckoutClient({ apiBase }: { apiBase: string | null }) {
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);
  const [regionCode, setRegionCode] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const load = useCallback(async (region = '', postal = '') => {
    if (apiBase === null) {
      setMessage('API adresi yapılandırılmamış. Checkout bilgileri alınamıyor.');
      setBusy(false);
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const params = new URLSearchParams({ countryCode: 'TR' });
      if (region.trim()) params.set('regionCode', region.trim());
      if (postal.trim()) params.set('postalCode', postal.trim());
      const response = await fetch(`${apiBase}/api/v1/checkout/quote?${params.toString()}`, {
        credentials: 'include',
        cache: 'no-store',
        headers: { accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Checkout ön kontrolü alınamadı (HTTP ${response.status}).`);
      const payload: unknown = await response.json();
      if (!isCheckoutQuote(payload)) throw new Error('Sunucudan beklenmeyen checkout verisi alındı.');
      setQuote(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Checkout bilgileri alınamadı.');
      setQuote(null);
    } finally {
      setBusy(false);
    }
  }, [apiBase]);

  useEffect(() => { void load('', ''); }, [load]);

  return <section className="checkout-content" aria-live="polite">
    {busy ? <p className="checkout-state">Checkout bilgileri doğrulanıyor…</p> : null}
    {message ? <p className="checkout-error" role="alert">{message}</p> : null}
    {!busy && quote ? <>
      <div className="checkout-layout">
        <div className="checkout-lines">
          <p className="eyebrow">YOUR ORDER / {String(quote.itemCount).padStart(2, '0')}</p>
          <h2>Seçkin.</h2>
          {quote.lines.length === 0 ? <div className="checkout-state"><p>Sepetinde ürün bulunmuyor.</p><Link href="/products" className="checkout-link">Koleksiyonu keşfet →</Link></div> : quote.lines.map((line) => <article className="checkout-line" key={line.itemId}>
            <div><strong>{line.product.name}</strong><p>{Object.values(line.options).join(' · ')} · {line.sku}</p><small>{line.quantity} adet · {line.stockAvailable ? `${line.availableStock} adet stokta` : 'Stok yetersiz'} · {line.priceValid ? 'Fiyat doğrulandı' : 'Fiyat yok'}</small></div>
            <strong>{line.lineAmountMinor === null ? '—' : formatMoneyMinor(line.lineAmountMinor, quote.currency, 'tr-TR')}</strong>
          </article>)}
          <Link href="/cart" className="checkout-link">← Sepete dön</Link>
        </div>
        <aside className="checkout-summary">
          <p className="eyebrow">CHECKOUT READINESS</p>
          <h2>Son kontrol.</h2>
          <div><span>Ürün ara toplamı</span><strong>{quote.subtotalMinor === null ? '—' : formatMoneyMinor(quote.subtotalMinor, quote.currency, 'tr-TR')}</strong></div>
          <div><span>Kargo</span><strong>{quote.shippingMinor === null ? 'Henüz hesaplanmadı' : formatMoneyMinor(quote.shippingMinor, quote.currency, 'tr-TR')}</strong></div>
          <div><span>Vergi toplamı (dahil olan vergiler dahil)</span><strong>{quote.taxMinor === null ? 'Henüz hesaplanmadı' : formatMoneyMinor(quote.taxMinor, quote.currency, 'tr-TR')}</strong></div>
          <div className="checkout-total"><span>Genel toplam</span><strong>{quote.grandTotalMinor === null ? 'Henüz kesinleşmedi' : formatMoneyMinor(quote.grandTotalMinor, quote.currency, 'tr-TR')}</strong></div>
          <form className="checkout-destination" onSubmit={(event) => { event.preventDefault(); void load(regionCode, postalCode); }}>
            <p className="eyebrow">TESLİMAT BÖLGESİ / TR</p>
            <label>Bölge kodu (ör. TR-34)<input value={regionCode} onChange={(event) => setRegionCode(event.target.value)} maxLength={80} autoComplete="address-level1" /></label>
            <label>Posta kodu<input value={postalCode} onChange={(event) => setPostalCode(event.target.value)} maxLength={24} autoComplete="postal-code" /></label>
            <button type="submit" className="checkout-refresh" disabled={busy}>Teslimat tahminini güncelle</button>
          </form>
          <p className="checkout-blocker-title">Sipariş oluşturma kapıları</p>
          <ul className="checkout-blockers">{quote.blockers.map((blocker) => <li key={blocker}>{BLOCKER_LABELS[blocker] ?? blocker}</li>)}</ul>
          <p className="checkout-note">{quote.note}</p>
          <small className="checkout-diagnostics">Kargo kuralı: {quote.diagnostics.shipping} · Vergi kuralı: {quote.diagnostics.tax}</small>
          <button type="button" className="checkout-submit" disabled aria-disabled="true">Sipariş oluşturma şu anda kapalı</button>
          <button type="button" className="checkout-refresh" onClick={() => void load(regionCode, postalCode)}>Durumu yeniden kontrol et</button>
        </aside>
      </div>
    </> : null}
  </section>;
}

