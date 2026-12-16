'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { formatMoneyMinor } from '../../lib/format-money';
import { parsePublicWishlist, type PublicWishlistItem } from '../../lib/wishlist';

function optionLabel(options: unknown): string {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return 'Standart varyant';
  const values = Object.entries(options as Record<string, unknown>)
    .filter(([key, value]) => /^[\p{L}\p{N} _-]{1,32}$/u.test(key)
      && (typeof value === 'string' || typeof value === 'number') && String(value).length <= 48)
    .slice(0, 5);
  return values.length ? values.map(([key, value]) => `${key}: ${String(value)}`).join(' · ') : 'Standart varyant';
}

async function readJson(response: Response): Promise<unknown> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 500_000) return null;
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > 500_000) return null;
  try { return JSON.parse(body) as unknown; } catch { return null; }
}

export function AccountWishlist({ apiBase }: { apiBase: string | null }) {
  const [items, setItems] = useState<PublicWishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('Favori servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/wishlist`, { credentials: 'include', cache: 'no-store' });
      const payload = await readJson(response);
      const parsed = parsePublicWishlist(payload);
      if (!response.ok || !parsed) throw new Error('Favori listesi şu anda doğrulanamıyor.');
      setItems(parsed);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Favori listesi yüklenemedi.');
    } finally { setLoading(false); }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function remove(item: PublicWishlistItem) {
    if (apiBase === null || removingId) return;
    setRemovingId(item.variantId);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/wishlist/items/${encodeURIComponent(item.variantId)}`, {
        method: 'DELETE', credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Ürün favorilerden çıkarılamadı.');
      setItems((previous) => previous.filter((candidate) => candidate.variantId !== item.variantId));
      setMessage('Ürün favorilerinden çıkarıldı.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Favori işlemi tamamlanamadı.');
    } finally { setRemovingId(null); }
  }

  return <section className="account-wishlist-section">
    <div className="account-resource-heading">
      <div><p className="account-eyebrow">YOUR SELECTION</p><h3>Favorilerin</h3></div>
      <span>{items.length}/100</span>
    </div>
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    {loading ? <p className="account-resource-empty">Favoriler yükleniyor…</p> : items.length === 0
      ? <div className="account-wishlist-empty"><p>Henüz favori listene ürün eklemedin.</p><Link href="/products">Koleksiyonu keşfet →</Link></div>
      : <div className="account-wishlist-list">{items.map((item) => <article className="account-wishlist-row" key={item.id}>
        <div className="account-wishlist-main">
          <Link href={`/products/${encodeURIComponent(item.product.slug)}`} className="account-wishlist-title">{item.product.name}</Link>
          <small>{optionLabel(item.options)} · SKU {item.sku}</small>
          {item.price ? <strong>{formatMoneyMinor(item.price.amountMinor, item.price.currency, 'tr-TR')}</strong>
            : <span className="account-wishlist-unpriced">Fiyat şu anda yayınlanmıyor</span>}
        </div>
        <button type="button" onClick={() => void remove(item)} disabled={!!removingId}>
          {removingId === item.variantId ? 'Çıkarılıyor…' : 'Favoriden çıkar'}
        </button>
      </article>)}</div>}
    <p className="account-session-note">Favori listendeki ürünler stok ayırmaz. Fiyat ve stok, sepete ekleme ve checkout sırasında yeniden doğrulanır.</p>
  </section>;
}
