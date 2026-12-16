'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { formatMoneyMinor } from '../../lib/format-money';
import { parsePublicWishlist } from '../../lib/wishlist';

type Variant = {
  id: string;
  sku: string;
  options: unknown;
  price: { amountMinor: string; currency: string } | null;
};

function optionLabel(options: unknown): string {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return 'Standart';
  const entries = Object.entries(options as Record<string, unknown>)
    .filter(([key, value]) => /^[a-zA-Z0-9 _-]{1,32}$/.test(key)
      && (typeof value === 'string' || typeof value === 'number')
      && String(value).length <= 48)
    .slice(0, 5);
  return entries.length ? entries.map(([key, value]) => `${key}: ${String(value)}`).join(' · ') : 'Standart';
}

async function readPayload(response: Response): Promise<Record<string, unknown>> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 500_000) return {};
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > 500_000) return {};
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function AddToCart({ apiBase, variants }: { apiBase: string | null; variants: Variant[] }) {
  const [variantId, setVariantId] = useState(variants.find((variant) => variant.price !== null)?.id ?? variants[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState('');
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const selectedIsWishlisted = !!selected && wishlistIds.includes(selected.id);

  useEffect(() => {
    if (apiBase === null) return;
    let active = true;
    void fetch(`${apiBase}/api/v1/wishlist`, { credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) return null;
        const payload = await readPayload(response);
        return parsePublicWishlist(payload);
      })
      .then((items) => { if (active && items) setWishlistIds(items.map((item) => item.variantId)); })
      .catch(() => { /* Wishlist is optional until a signed-in customer opens the action. */ });
    return () => { active = false; };
  }, [apiBase]);

  async function add() {
    if (apiBase === null || !selected || !selected.price || busy) return;
    setBusy(true);
    setMessage('');
    setAdded(false);
    try {
      const response = await fetch(`${apiBase}/api/v1/cart/items/${encodeURIComponent(selected.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ quantity }),
        cache: 'no-store',
      });
      const payload = await readPayload(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Ürün sepete eklenemedi. Stok ve fiyatı tekrar kontrol et.');
        return;
      }
      setAdded(true);
      setMessage('Ürün sepetine eklendi. Stok henüz rezerve edilmedi; checkout sırasında yeniden doğrulanacak.');
    } catch {
      setMessage('Sepet servisine ulaşılamıyor. Lütfen tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleWishlist() {
    if (apiBase === null || !selected || wishlistBusy) return;
    setWishlistBusy(true);
    setWishlistMessage('');
    const removing = selectedIsWishlisted;
    try {
      const response = await fetch(`${apiBase}/api/v1/wishlist/items/${encodeURIComponent(selected.id)}`, {
        method: removing ? 'DELETE' : 'PUT',
        credentials: 'include',
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      const payload = await readPayload(response);
      if (response.status === 401 || response.status === 403) {
        setWishlistMessage('Favori listeni kullanmak için müşteri hesabına giriş yap.');
        return;
      }
      if (!response.ok) {
        setWishlistMessage(typeof payload.message === 'string' ? payload.message : 'Favori işlemi tamamlanamadı.');
        return;
      }
      setWishlistIds((previous) => removing
        ? previous.filter((id) => id !== selected.id)
        : previous.includes(selected.id) ? previous : [...previous, selected.id]);
      setWishlistMessage(removing ? 'Ürün favorilerinden çıkarıldı.' : 'Ürün favorilerine eklendi.');
    } catch {
      setWishlistMessage('Favori servisine şu anda ulaşılamıyor.');
    } finally {
      setWishlistBusy(false);
    }
  }

  if (!variants.length) {
    return <div className="cart-action-state" role="status">Bu ürün için etkin varyant bulunmuyor; satın alma ve favori işlemleri etkin değil.</div>;
  }

  return (
    <div className="add-to-cart" aria-live="polite">
      {variants.length > 1 ? <label className="cart-field">
        <span>Varyant</span>
        <select value={selected?.id ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setVariantId(event.target.value); setMessage(''); setWishlistMessage(''); }} disabled={busy || wishlistBusy}>
          {variants.map((variant) => <option key={variant.id} value={variant.id}>{optionLabel(variant.options)}{variant.price ? '' : ' — fiyat yok'}</option>)}
        </select>
      </label> : <p className="cart-variant-label">{optionLabel(selected?.options)}</p>}
      <label className="cart-field cart-quantity-field">
        <span>Adet</span>
        <select value={quantity} onChange={(event: ChangeEvent<HTMLSelectElement>) => setQuantity(Number(event.target.value))} disabled={busy || !selected?.price}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {selected?.price ? <p className="cart-unit-price">{formatMoneyMinor(selected.price.amountMinor, selected.price.currency, 'tr-TR')} / adet</p>
        : <p className="cart-message">Bu varyant için Türkiye pazarında aktif fiyat yok; satın alma etkin değil.</p>}
      <button type="button" className="cart-primary-button" onClick={add} disabled={busy || apiBase === null || !selected?.price}>
        {busy ? 'Sepete ekleniyor…' : 'Sepete ekle'}
      </button>
      {message ? <p className={added ? 'cart-message cart-message-success' : 'cart-message'} role="status">{message}</p> : null}
      {added ? <a className="cart-text-link" href="/cart">Sepeti görüntüle →</a> : null}
      <button type="button" className="wishlist-toggle-button" onClick={toggleWishlist} disabled={wishlistBusy || apiBase === null} aria-pressed={selectedIsWishlisted}>
        {wishlistBusy ? 'İşleniyor…' : selectedIsWishlisted ? '♥ Favorilerden çıkar' : '♡ Favorilere ekle'}
      </button>
      {wishlistMessage ? <p className="cart-message" role="status">{wishlistMessage} {wishlistMessage.includes('giriş yap') ? <a href="/account">Hesaba git</a> : null}</p> : null}
      {apiBase === null ? <p className="cart-message" role="alert">Sepet ve favori API adresi güvenli şekilde yapılandırılmamış.</p> : null}
    </div>
  );
}
