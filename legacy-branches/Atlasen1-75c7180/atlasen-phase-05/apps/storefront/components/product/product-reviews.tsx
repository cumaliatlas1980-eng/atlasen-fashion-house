'use client';

import { useCallback, useEffect, useState } from 'react';

type PublicReview = { id: string; rating: number; title: string; body: string; verifiedPurchase: boolean; approvedAt: string | null };
type ReviewPayload = {
  total: number; averageRating: number | null; distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
  page: number; pageSize: number; totalPages: number; items: PublicReview[];
};

async function readJson(response: Response): Promise<unknown> {
  const declared = response.headers.get('content-length');
  if (declared && /^\d+$/.test(declared) && Number(declared) > 1_000_000) return null;
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > 1_000_000) return null;
  try { return JSON.parse(text) as unknown; } catch { return null; }
}
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function isPayload(value: unknown): value is ReviewPayload {
  if (!isRecord(value) || !isRecord(value.distribution) || !Array.isArray(value.items)) return false;
  const distribution = value.distribution;
  const distributionOkay = ['1', '2', '3', '4', '5'].every((key) => Number.isSafeInteger(distribution[key]) && Number(distribution[key]) >= 0);
  const itemsOkay = value.items.length <= 24 && value.items.every((entry) => isRecord(entry)
    && typeof entry.id === 'string' && Number.isSafeInteger(entry.rating) && Number(entry.rating) >= 1 && Number(entry.rating) <= 5
    && typeof entry.title === 'string' && typeof entry.body === 'string' && typeof entry.verifiedPurchase === 'boolean'
    && (entry.approvedAt === null || (typeof entry.approvedAt === 'string' && Number.isFinite(Date.parse(entry.approvedAt)))));
  return Number.isSafeInteger(value.total) && Number(value.total) >= 0
    && (value.averageRating === null || (typeof value.averageRating === 'number' && Number.isFinite(value.averageRating) && value.averageRating >= 1 && value.averageRating <= 5))
    && Number.isSafeInteger(value.page) && Number(value.page) >= 1
    && Number.isSafeInteger(value.totalPages) && Number(value.totalPages) >= 1
    && Number.isSafeInteger(value.pageSize) && Number(value.pageSize) >= 1 && Number(value.pageSize) <= 24
    && distributionOkay && itemsOkay;
}

export function ProductReviews({ apiBase, productId }: { apiBase: string | null; productId: string }) {
  const [payload, setPayload] = useState<ReviewPayload | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async (nextPage: number) => {
    if (apiBase === null) { setLoading(false); setMessage('Değerlendirme servisi yapılandırılmamış.'); return; }
    setLoading(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/products/${encodeURIComponent(productId)}/reviews?page=${nextPage}&pageSize=10`, {
        cache: 'no-store', headers: { accept: 'application/json' },
      });
      const value = await readJson(response);
      if (!response.ok || !isPayload(value)) {
        throw new Error(isRecord(value) && typeof value.message === 'string' ? value.message : 'Ürün değerlendirmeleri yüklenemedi.');
      }
      setPayload(value); setPage(value.page);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Ürün değerlendirmeleri yüklenemedi.'); }
    finally { setLoading(false); }
  }, [apiBase, productId]);

  useEffect(() => { void refresh(page); }, [refresh]);

  return <section className="product-reviews-section" aria-labelledby="product-reviews-heading">
    <div className="product-reviews-heading"><div><p className="eyebrow">CUSTOMER VOICES</p><h2 id="product-reviews-heading">Ürün değerlendirmeleri</h2></div>
      {payload && payload.total > 0 ? <div className="product-reviews-average"><strong>{payload.averageRating?.toFixed(1)}</strong><span>{'★'.repeat(Math.round(payload.averageRating ?? 0))} · {payload.total} değerlendirme</span></div> : null}</div>
    {message ? <p className="product-reviews-message" role="status">{message}</p> : null}
    {loading ? <p className="product-reviews-empty">Değerlendirmeler yükleniyor…</p> : payload?.items.length ? <div className="product-reviews-list">
      {payload.items.map((review) => <article className="product-review-card" key={review.id}>
        <div className="product-review-top"><span aria-label={`${review.rating} / 5 yıldız`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span><small>{review.verifiedPurchase ? 'Doğrulanmış satın alma' : 'Değerlendirme'}</small></div>
        <h3>{review.title}</h3><p>{review.body}</p>
        {review.approvedAt ? <time dateTime={review.approvedAt}>{new Date(review.approvedAt).toLocaleDateString('tr-TR')}</time> : null}
      </article>)}
      {payload.totalPages > 1 ? <nav className="product-reviews-pagination" aria-label="Değerlendirme sayfaları">
        <button type="button" disabled={loading || page <= 1} onClick={() => void refresh(page - 1)}>Önceki</button>
        <span>{page} / {payload.totalPages}</span>
        <button type="button" disabled={loading || page >= payload.totalPages} onClick={() => void refresh(page + 1)}>Sonraki</button>
      </nav> : null}
    </div> : <p className="product-reviews-empty">Bu ürün için henüz yayımlanmış değerlendirme bulunmuyor.</p>}
    <p className="product-reviews-note">Yalnızca teslim edilmiş siparişlerle doğrulanan müşteri değerlendirmeleri kabul edilir. Yeni değerlendirmeler moderasyon onayından sonra yayımlanır.</p>
  </section>;
}
