'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

type OrderItem = { id: string; variantId: string | null; nameSnapshot: string; skuSnapshot: string; quantity: number; variant: { product: { id: string; slug: string; name: string } } | null };
type Order = { id: string; orderNumber: string; status: string; items: OrderItem[]; shipments: Array<{ status: string }> };
type CustomerReview = {
  id: string; rating: number; title: string; body: string; status: string; verifiedPurchase: boolean; createdAt: string;
  product: { id: string; slug: string; name: string };
};

async function readJson(response: Response): Promise<unknown> {
  const declared = response.headers.get('content-length');
  if (declared && /^\d+$/.test(declared) && Number(declared) > 1_000_000) return null;
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > 1_000_000) return null;
  try { return JSON.parse(text) as unknown; } catch { return null; }
}

function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function isOrder(value: unknown): value is Order {
  if (!record(value)) return false;
  return typeof value.id === 'string' && typeof value.orderNumber === 'string' && typeof value.status === 'string'
    && Array.isArray(value.items) && value.items.every((entry) => record(entry) && typeof entry.id === 'string'
      && (entry.variantId === null || typeof entry.variantId === 'string') && typeof entry.nameSnapshot === 'string'
      && typeof entry.skuSnapshot === 'string' && Number.isSafeInteger(entry.quantity) && Number(entry.quantity) > 0
      && (entry.variant === null || (record(entry.variant) && record(entry.variant.product) && typeof entry.variant.product.id === 'string' && typeof entry.variant.product.slug === 'string' && typeof entry.variant.product.name === 'string')))
    && Array.isArray(value.shipments) && value.shipments.every((shipment) => record(shipment) && typeof shipment.status === 'string');
}
function isReview(value: unknown): value is CustomerReview {
  if (!record(value) || !record(value.product)) return false;
  return typeof value.id === 'string' && Number.isSafeInteger(value.rating) && Number(value.rating) >= 1 && Number(value.rating) <= 5
    && typeof value.title === 'string' && typeof value.body === 'string' && typeof value.status === 'string'
    && typeof value.verifiedPurchase === 'boolean' && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt))
    && typeof value.product.id === 'string' && typeof value.product.slug === 'string' && typeof value.product.name === 'string';
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = { PENDING: 'Moderasyon bekliyor', APPROVED: 'Yayında', REJECTED: 'Yayımlanmadı', HIDDEN: 'Gizlendi' };
  return labels[status] ?? 'Durum bilinmiyor';
}

export function AccountReviews({ apiBase }: { apiBase: string | null }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [orderItemId, setOrderItemId] = useState('');
  const [rating, setRating] = useState('5');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('Değerlendirme servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const [ordersResponse, reviewsResponse] = await Promise.all([
        fetch(`${apiBase}/api/v1/customers/me/orders`, { credentials: 'include', cache: 'no-store' }),
        fetch(`${apiBase}/api/v1/customers/me/reviews`, { credentials: 'include', cache: 'no-store' }),
      ]);
      const [ordersPayload, reviewsPayload] = await Promise.all([readJson(ordersResponse), readJson(reviewsResponse)]);
      if (!ordersResponse.ok || !Array.isArray(ordersPayload) || !ordersPayload.every(isOrder)) throw new Error('Sipariş verileri doğrulanamadı.');
      if (!reviewsResponse.ok || !Array.isArray(reviewsPayload) || reviewsPayload.length > 50 || !reviewsPayload.every(isReview)) throw new Error('Değerlendirmeler doğrulanamadı.');
      setOrders(ordersPayload); setReviews(reviewsPayload); setMessage('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Değerlendirmeler yüklenemedi.'); }
    finally { setLoading(false); }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  const reviewedProducts = useMemo(() => new Set(reviews.map((review) => review.product.id)), [reviews]);
  const eligibleItems = useMemo(() => orders
    .filter((order) => order.status === 'DELIVERED' && order.shipments.some((shipment) => shipment.status === 'DELIVERED'))
    .flatMap((order) => order.items.filter((item) => item.variantId).map((item) => ({ ...item, orderNumber: order.orderNumber })))
    .filter((item) => !!item.variant && !reviewedProducts.has(item.variant.product.id)), [orders, reviewedProducts]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (apiBase === null || saving) return;
    if (!orderItemId || !Number.isSafeInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 || title.trim().length < 3 || body.trim().length < 5) {
      setMessage('Satın alınan ürünü, puanı, başlığı ve yorum metnini kontrol et.'); return;
    }
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/reviews`, {
        method: 'POST', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ orderItemId, rating: Number(rating), title: title.trim(), body: body.trim() }),
      });
      const payload = await readJson(response);
      if (!response.ok || !record(payload) || typeof payload.id !== 'string') {
        throw new Error(record(payload) && typeof payload.message === 'string' ? payload.message : 'Değerlendirme gönderilemedi.');
      }
      setOrderItemId(''); setRating('5'); setTitle(''); setBody('');
      await refresh();
      setMessage('Değerlendirmen alındı. Yayına alınmadan önce moderasyon kontrolünden geçecek.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Değerlendirme gönderilemedi.'); }
    finally { setSaving(false); }
  }

  return <section className="account-reviews-section">
    <div className="account-resource-heading"><div><p className="account-eyebrow">VERIFIED EXPERIENCE</p><h3>Ürün değerlendirmeleri</h3></div><button type="button" onClick={() => void refresh()} disabled={loading || saving}>Yenile</button></div>
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    {loading ? <p className="account-resource-empty">Değerlendirmeler yükleniyor…</p> : reviews.length === 0 ? <p className="account-resource-empty">Henüz değerlendirme paylaşmadın.</p> : <div className="account-review-list">
      {reviews.map((review) => <article className="account-review-row" key={review.id}>
        <div><a href={`/products/${encodeURIComponent(review.product.slug)}`}>{review.product.name}</a><strong>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} · {review.title}</strong><p>{review.body}</p><small>{new Date(review.createdAt).toLocaleDateString('tr-TR')} · {review.verifiedPurchase ? 'Doğrulanmış satın alma' : 'Satın alma doğrulanmadı'}</small></div>
        <span>{statusLabel(review.status)}</span>
      </article>)}
    </div>}
    {!loading && eligibleItems.length > 0 ? <form className="account-review-form" onSubmit={submit}>
      <p className="account-eyebrow">WRITE A REVIEW</p><h4>Satın aldığın ürünü değerlendir</h4>
      <label>Ürün / sipariş
        <select value={orderItemId} onChange={(event: ChangeEvent<HTMLSelectElement>) => setOrderItemId(event.target.value)} required>
          <option value="">Ürün seç</option>{eligibleItems.map((item) => <option key={item.id} value={item.id}>{item.variant?.product.name ?? item.nameSnapshot} · {item.orderNumber}</option>)}
        </select>
      </label>
      <label>Puan
        <select value={rating} onChange={(event: ChangeEvent<HTMLSelectElement>) => setRating(event.target.value)}>{[5, 4, 3, 2, 1].map((value) => <option value={value} key={value}>{value} / 5</option>)}</select>
      </label>
      <label>Başlık<input value={title} onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)} maxLength={120} required /></label>
      <label>Yorum<textarea value={body} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setBody(event.target.value)} maxLength={3000} rows={5} required /></label>
      <button className="account-button" type="submit" disabled={saving || !orderItemId}>{saving ? 'Gönderiliyor…' : 'Değerlendirmeyi gönder'}</button>
      <p className="account-session-note">Yalnızca teslim edilmiş siparişlerdeki ürünler için değerlendirme kabul edilir. Bir müşteri aynı ürünü yalnızca bir kez değerlendirebilir. Yorumlar moderasyon onayından sonra yayımlanır.</p>
    </form> : null}
  </section>;
}
