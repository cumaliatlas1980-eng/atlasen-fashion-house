'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { formatMoneyMinor } from '../../lib/format-money';

type CartLine = {
  itemId: string;
  variantId: string;
  sku: string;
  options: unknown;
  product: { id: string; slug: string; name: string; shortDescription: string | null };
  quantity: number;
  unitAmountMinor: string | null;
  compareAtMinor: string | null;
  lineAmountMinor: string | null;
  currency: string;
  availableStock: number;
  purchasable: boolean;
};
type Cart = {
  id: string;
  currency: string;
  expiresAt: string | null;
  lines: CartLine[];
  itemCount: number;
  subtotalMinor: string | null;
  canCheckout: boolean;
  note: string;
};

function isCart(value: unknown): value is Cart {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const cart = value as Record<string, unknown>;
  return typeof cart.id === 'string' && cart.currency === 'TRY'
    && Array.isArray(cart.lines) && cart.lines.length <= 40
    && Number.isSafeInteger(cart.itemCount) && typeof cart.canCheckout === 'boolean'
    && (cart.subtotalMinor === null || (typeof cart.subtotalMinor === 'string' && /^\d{1,30}$/.test(cart.subtotalMinor)))
    && cart.lines.every((line) => {
      if (!line || typeof line !== 'object' || Array.isArray(line)) return false;
      const item = line as Record<string, unknown>;
      return typeof item.itemId === 'string' && typeof item.variantId === 'string'
        && typeof item.sku === 'string' && typeof item.quantity === 'number'
        && Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 10
        && typeof item.product === 'object' && item.product !== null
        && typeof (item.product as Record<string, unknown>).slug === 'string'
        && typeof (item.product as Record<string, unknown>).name === 'string'
        && (item.unitAmountMinor === null || (typeof item.unitAmountMinor === 'string' && /^\d{1,30}$/.test(item.unitAmountMinor)))
        && (item.lineAmountMinor === null || (typeof item.lineAmountMinor === 'string' && /^\d{1,30}$/.test(item.lineAmountMinor)))
        && Number.isSafeInteger(item.availableStock) && typeof item.purchasable === 'boolean';
    });
}

async function readPayload(response: Response): Promise<unknown> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 500_000) return null;
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > 500_000) return null;
  try { return JSON.parse(body) as unknown; } catch { return null; }
}

function optionsLabel(value: unknown): string {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Varyant';
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([key, item]) => /^[a-zA-Z0-9 _-]{1,32}$/.test(key)
      && (typeof item === 'string' || typeof item === 'number') && String(item).length <= 48)
    .slice(0, 5);
  return entries.length ? entries.map(([key, item]) => `${key}: ${String(item)}`).join(' · ') : 'Varyant';
}

export function CartClient({ apiBase }: { apiBase: string | null }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadCart = useCallback(async () => {
    if (apiBase === null) { setBusy(false); setMessage('Sepet API adresi yapılandırılmamış.'); return; }
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/cart`, { credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' } });
      const payload = await readPayload(response);
      if (!response.ok || !isCart(payload)) throw new Error('Sepet bilgisi güvenli biçimde doğrulanamadı.');
      setCart(payload);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sepet servisine ulaşılamıyor.');
      setCart(null);
    } finally { setBusy(false); }
  }, [apiBase]);

  useEffect(() => { void loadCart(); }, [loadCart]);

  async function changeQuantity(variantId: string, quantity: number) {
    if (apiBase === null || quantity < 1 || quantity > 10) return;
    setWorkingId(variantId);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/cart/items/${encodeURIComponent(variantId)}`, {
        method: 'PUT', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      const payload = await readPayload(response);
      if (!response.ok || !isCart(payload)) {
        const errorPayload = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
        throw new Error(typeof errorPayload.message === 'string' ? errorPayload.message : 'Adet güncellenemedi.');
      }
      setCart(payload);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Adet güncellenemedi.'); }
    finally { setWorkingId(null); }
  }

  async function removeItem(variantId: string) {
    if (apiBase === null) return;
    setWorkingId(variantId);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/cart/items/${encodeURIComponent(variantId)}`, {
        method: 'DELETE', credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = await readPayload(response);
      if (!response.ok || !isCart(payload)) throw new Error('Ürün sepetten çıkarılamadı.');
      setCart(payload);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Ürün sepetten çıkarılamadı.'); }
    finally { setWorkingId(null); }
  }

  async function clearCart() {
    if (apiBase === null) return;
    setWorkingId('all');
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/cart`, { method: 'DELETE', credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' } });
      const payload = await readPayload(response);
      if (!response.ok || !isCart(payload)) throw new Error('Sepet temizlenemedi.');
      setCart(payload);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Sepet temizlenemedi.'); }
    finally { setWorkingId(null); }
  }

  return (
    <section className="cart-page-content" aria-live="polite">
      {busy ? <p className="cart-state">Sepet yükleniyor…</p> : null}
      {message ? <p className="cart-error" role="alert">{message}</p> : null}
      {!busy && cart && cart.lines.length === 0 ? (
        <div className="cart-state"><p className="eyebrow">YOUR SELECTION / 00</p><h2>Sepetin şu anda boş.</h2><p>Ürünleri keşfet ve kendi seçkini oluştur.</p><Link href="/products" className="cart-primary-link">Koleksiyonu keşfet →</Link></div>
      ) : null}
      {!busy && cart && cart.lines.length > 0 ? <>
        <div className="cart-layout">
          <div className="cart-lines">
            {cart.lines.map((line) => <article className="cart-line" key={line.itemId}>
              <div className="cart-line-placeholder" aria-hidden="true">A.</div>
              <div className="cart-line-main">
                <Link href={`/products/${encodeURIComponent(line.product.slug)}`} className="cart-line-title">{line.product.name}</Link>
                <p>{optionsLabel(line.options)} · SKU {line.sku}</p>
                <p className={line.purchasable ? 'cart-stock cart-stock-ok' : 'cart-stock'}>
                  {line.purchasable ? `${line.availableStock} adet mevcut` : line.availableStock > 0 ? `Yalnızca ${line.availableStock} adet mevcut veya ürün satılamıyor` : 'Şu anda stokta yok'}
                </p>
                <div className="cart-line-controls">
                  <label>Adet <select aria-label={`${line.product.name} adedi`} value={line.quantity} disabled={workingId !== null} onChange={(event: ChangeEvent<HTMLSelectElement>) => void changeQuantity(line.variantId, Number(event.target.value))}>
                    {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value}</option>)}
                  </select></label>
                  <button type="button" onClick={() => void removeItem(line.variantId)} disabled={workingId !== null}>Kaldır</button>
                </div>
              </div>
              <strong className="cart-line-price">{line.lineAmountMinor === null ? 'Fiyat bulunmuyor' : formatMoneyMinor(line.lineAmountMinor, line.currency, 'tr-TR')}</strong>
            </article>)}
            <button type="button" className="cart-clear-button" onClick={() => void clearCart()} disabled={workingId !== null}>Sepeti temizle</button>
          </div>
          <aside className="cart-summary">
            <p className="eyebrow">ORDER SUMMARY</p><h2>Sipariş özeti</h2>
            <div><span>Ürün adedi</span><strong>{cart.itemCount}</strong></div>
            <div><span>Ara toplam</span><strong>{cart.subtotalMinor === null ? '—' : formatMoneyMinor(cart.subtotalMinor, cart.currency, 'tr-TR')}</strong></div>
            <p>Kargo ve vergiler checkout aşamasında, teslimat adresi ve ülke kurallarına göre hesaplanır.</p>
            <Link href="/checkout" className="cart-checkout-button">Teslimat ve ödeme kontrolüne geç</Link>
            <p className="cart-summary-note">{cart.note} Sepetteki ürünler rezerve edilmez. Sipariş oluşturma ve ödeme akışı henüz etkin değildir; checkout ekranı eksik altyapı kapılarını açıkça gösterir.</p>
          </aside>
        </div>
      </> : null}
    </section>
  );
}
