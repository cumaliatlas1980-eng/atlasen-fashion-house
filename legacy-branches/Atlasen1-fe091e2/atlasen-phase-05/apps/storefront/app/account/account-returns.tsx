'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

type ReturnOrderItem = { id: string; nameSnapshot: string; quantity: number; deliveredQuantity: number; alreadyRequestedQuantity: number; remainingReturnSelectionQuantity: number };
type ReturnOrder = { id: string; orderNumber: string; status: string; items: ReturnOrderItem[] };
type ReturnEligibleOrderPage = { items: ReturnOrder[]; nextCursor: string | null };
type ReturnRequest = {
  id: string;
  status: string;
  reasonCode: string;
  resolutionPreference?: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string };
  items: Array<{ quantity: number; reasonCode?: string | null; conditionCode?: string | null; customerNote?: string | null; orderItem: { id: string; nameSnapshot: string; skuSnapshot: string } }>;
  events?: Array<{ id: string; eventCode: string; customerMessage: string | null; createdAt: string }>;
};
type SelectedQuantities = Record<string, number>;
type ReasonCode = 'WRONG_SIZE' | 'QUALITY_ISSUE' | 'DAMAGED_ITEM' | 'INCORRECT_ITEM' | 'COLOR_DIFFERENT' | 'MATERIAL_EXPECTATION' | 'DESCRIPTION_MISMATCH' | 'CHANGED_MIND' | 'OTHER';

async function readJson(response: Response): Promise<unknown> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 1_000_000) return null;
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > 1_000_000) return null;
  try { return JSON.parse(body) as unknown; } catch { return null; }
}
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function isOrder(value: unknown): value is ReturnOrder {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string' && typeof value.orderNumber === 'string' && typeof value.status === 'string'
    && Array.isArray(value.items) && value.items.every((line) => isRecord(line) && typeof line.id === 'string'
      && typeof line.nameSnapshot === 'string' && Number.isSafeInteger(line.quantity) && Number(line.quantity) >= 1
      && Number.isSafeInteger(line.deliveredQuantity) && Number(line.deliveredQuantity) >= 0 && Number(line.deliveredQuantity) <= Number(line.quantity)
      && Number.isSafeInteger(line.alreadyRequestedQuantity) && Number(line.alreadyRequestedQuantity) >= 0
      && Number.isSafeInteger(line.remainingReturnSelectionQuantity) && Number(line.remainingReturnSelectionQuantity) >= 0
      && Number(line.remainingReturnSelectionQuantity) <= Number(line.deliveredQuantity));
}
function isReturnEligibleOrderPage(value: unknown): value is ReturnEligibleOrderPage {
  return isRecord(value) && Array.isArray(value.items) && value.items.every(isOrder)
    && (value.nextCursor === null || typeof value.nextCursor === 'string');
}

function isReturnRequest(value: unknown): value is ReturnRequest {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.status !== 'string'
    || typeof value.reasonCode !== 'string' || typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt))
    || !isRecord(value.order) || typeof value.order.id !== 'string' || typeof value.order.orderNumber !== 'string'
    || !Array.isArray(value.items)) return false;
  const validItems = value.items.every((line) => isRecord(line) && Number.isSafeInteger(line.quantity) && Number(line.quantity) > 0
    && isRecord(line.orderItem) && typeof line.orderItem.id === 'string' && typeof line.orderItem.nameSnapshot === 'string');
  const validEvents = value.events === undefined || (Array.isArray(value.events) && value.events.every((event) => isRecord(event)
    && typeof event.id === 'string' && typeof event.eventCode === 'string' && (event.customerMessage === null || typeof event.customerMessage === 'string')
    && typeof event.createdAt === 'string' && Number.isFinite(Date.parse(event.createdAt))));
  return validItems && validEvents;
}

const reasons: ReadonlyArray<{ code: ReasonCode; label: string; prompt: string }> = [
  { code: 'WRONG_SIZE', label: 'Beden / kalıp uygun değil', prompt: 'Etiket bedenini ve nasıl oturduğunu açıkla. Değişim tercihini seçebilirsin.' },
  { code: 'QUALITY_ISSUE', label: 'Kalite / işçilik sorunu', prompt: 'Sorunun görüldüğü bölgeyi ve ne olduğunu tarif et.' },
  { code: 'DAMAGED_ITEM', label: 'Hasarlı teslimat', prompt: 'Üründeki hasarı ve ambalajın durumunu tarif et.' },
  { code: 'INCORRECT_ITEM', label: 'Yanlış ürün / varyant', prompt: 'Siparişteki ve gelen üründeki farkı belirt.' },
  { code: 'COLOR_DIFFERENT', label: 'Renk beklentimden farklı', prompt: 'Renk farkını mümkünse gün ışığında gördüğün şekilde açıkla.' },
  { code: 'MATERIAL_EXPECTATION', label: 'Materyal / doku beklentimden farklı', prompt: 'Beklediğin materyal hissi ile ürünü karşılaştır.' },
  { code: 'DESCRIPTION_MISMATCH', label: 'Ürün açıklamasıyla uyuşmuyor', prompt: 'Hangi ürün bilgisinin farklı olduğunu belirt.' },
  { code: 'CHANGED_MIND', label: 'Fikrimi değiştirdim', prompt: 'Ek açıklama zorunlu değil.' },
  { code: 'OTHER', label: 'Diğer', prompt: 'Talebini anlamamıza yardımcı olacak kısa bir açıklama yaz.' },
];
const statusLabels: Record<string, string> = {
  REQUESTED: 'Talep alındı', APPROVED: 'Talep onaylandı', REJECTED: 'Talep reddedildi', LABEL_CREATED: 'Kargo etiketi oluşturuldu',
  IN_TRANSIT: 'Ürün yolda', RECEIVED: 'Ürün teslim alındı', INSPECTED: 'Ürün incelendi', REFUNDED: 'İade tamamlandı', CLOSED: 'Kapatıldı',
};
const resolutionLabels = { REFUND: 'Ücret iadesi', EXCHANGE: 'Ürün / beden değişimi', STORE_CREDIT: 'Mağaza kredisi' } as const;

export function AccountReturns({ apiBase }: { apiBase: string | null }) {
  const [orders, setOrders] = useState<ReturnOrder[]>([]);
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [ordersCursor, setOrdersCursor] = useState<string | null>(null);
  const [loadingMoreOrders, setLoadingMoreOrders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedQuantities, setSelectedQuantities] = useState<SelectedQuantities>({});
  const [selectedReasons, setSelectedReasons] = useState<Record<string, ReasonCode>>({});
  const [selectedNotes, setSelectedNotes] = useState<Record<string, string>>({});
  const [selectedConditions, setSelectedConditions] = useState<Record<string, string>>({});
  const idempotencyKeyRef = useRef<string | null>(null);
  const [resolutionPreference, setResolutionPreference] = useState<keyof typeof resolutionLabels>('REFUND');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('İade servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const [orderResponse, returnResponse] = await Promise.all([
        fetch(`${apiBase}/api/v1/customers/me/return-eligible-orders`, { credentials: 'include', cache: 'no-store' }),
        fetch(`${apiBase}/api/v1/customers/me/returns`, { credentials: 'include', cache: 'no-store' }),
      ]);
      const [orderPayload, returnPayload] = await Promise.all([readJson(orderResponse), readJson(returnResponse)]);
      if (!orderResponse.ok || !isReturnEligibleOrderPage(orderPayload)) throw new Error('Teslim edilmiş sipariş bilgileri doğrulanamadı.');
      if (!returnResponse.ok || !Array.isArray(returnPayload) || !returnPayload.every(isReturnRequest)) throw new Error('İade talepleri doğrulanamadı.');
      setOrders(orderPayload.items); setOrdersCursor(orderPayload.nextCursor); setRequests(returnPayload);
      const firstDelivered = orderPayload.items.find((order) => order.items.some((item) => item.remainingReturnSelectionQuantity > 0))
        ?? orderPayload.items.find((order) => order.items.some((item) => item.deliveredQuantity > 0));
      setSelectedOrderId((current) => {
        const currentOrder = orderPayload.items.find((order) => order.id === current);
        return currentOrder?.items.some((item) => item.remainingReturnSelectionQuantity > 0) ? current : firstDelivered?.id || '';
      });
      setMessage('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'İade verileri yüklenemedi.'); }
    finally { setLoading(false); }
  }, [apiBase]);
  useEffect(() => { void refresh(); }, [refresh]);

  async function loadOlderDeliveredOrders() {
    if (apiBase === null || !ordersCursor || loadingMoreOrders) return;
    setLoadingMoreOrders(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/return-eligible-orders?cursor=${encodeURIComponent(ordersCursor)}`, {
        credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = await readJson(response);
      if (!response.ok || !isReturnEligibleOrderPage(payload)) throw new Error('Daha eski teslim edilmiş siparişler yüklenemedi.');
      const newOrders = payload.items.filter((order) => !orders.some((current) => current.id === order.id));
      setOrders((current) => {
        const seen = new Set(current.map((order) => order.id));
        return [...current, ...newOrders.filter((order) => !seen.has(order.id))];
      });
      if (!orders.some((order) => order.id === selectedOrderId && order.items.some((item) => item.remainingReturnSelectionQuantity > 0))) {
        const firstAvailable = newOrders.find((order) => order.items.some((item) => item.remainingReturnSelectionQuantity > 0));
        if (firstAvailable) setSelectedOrderId(firstAvailable.id);
      }
      setOrdersCursor(payload.nextCursor);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Daha eski siparişler yüklenemedi.');
    } finally {
      setLoadingMoreOrders(false);
    }
  }

  const deliveredOrders = useMemo(() => orders.filter((order) => order.items.some((item) => item.deliveredQuantity > 0)), [orders]);
  const selectedOrder = deliveredOrders.find((order) => order.id === selectedOrderId) ?? deliveredOrders[0];
  const selectedLineIds = Object.entries(selectedQuantities).filter(([, quantity]) => quantity >= 1).map(([id]) => id);
  const readyToSubmit = selectedLineIds.length > 0 && selectedLineIds.every((id) => !!selectedReasons[id]);

  async function submit() {
    if (apiBase === null || !selectedOrder || saving) return;
    const selectedLines = Object.entries(selectedQuantities).filter(([, quantity]) => quantity >= 1);
    if (!selectedLines.length) { setMessage('İade talebine en az bir ürün ekle.'); return; }
    if (selectedLines.some(([orderItemId]) => !selectedReasons[orderItemId])) { setMessage('Lütfen talebe eklediğin her ürün için ayrı bir iade nedeni seç.'); return; }
    const firstSelectedOrderItemId = selectedLines[0]?.[0];
    const firstReasonCode = firstSelectedOrderItemId ? selectedReasons[firstSelectedOrderItemId] : undefined;
    if (!firstReasonCode) { setMessage('Lütfen talebe eklediğin her ürün için ayrı bir iade nedeni seç.'); return; }
    const items = selectedLines.map(([orderItemId, quantity]) => ({ orderItemId, quantity, reasonCode: selectedReasons[orderItemId], conditionCode: selectedConditions[orderItemId] || undefined, customerNote: selectedNotes[orderItemId]?.trim() || undefined }));
    setSaving(true); setMessage('');
    const idempotencyKey = idempotencyKeyRef.current ?? crypto.randomUUID();
    idempotencyKeyRef.current = idempotencyKey;
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/returns`, {
        method: 'POST', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json', 'idempotency-key': idempotencyKey },
        body: JSON.stringify({ orderId: selectedOrder.id, reasonCode: firstReasonCode, resolutionPreference, customerNote: note, items }),
      });
      const payload = await readJson(response);
      if (!response.ok || !isReturnRequest(payload)) {
        const body = isRecord(payload) ? payload : {};
        throw new Error(typeof body.message === 'string' ? body.message : 'İade talebi oluşturulamadı.');
      }
      setSelectedQuantities({}); setSelectedReasons({}); setSelectedNotes({}); setSelectedConditions({}); setNote(''); idempotencyKeyRef.current = null;
      await refresh();
      setMessage('İade talebin kaydedildi. Operasyon ekibi uygunluk, ürün ve çözüm tercihini inceleyecek. Onay, etiket ve geri ödeme bu kayıtla otomatik oluşmaz.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'İade talebi oluşturulamadı.'); }
    finally { setSaving(false); }
  }

  function setQuantity(item: ReturnOrderItem, raw: string) {
    const value = Number(raw);
    setSelectedQuantities((previous) => {
      const next = { ...previous };
      if (!Number.isSafeInteger(value) || value < 1) delete next[item.id];
      else next[item.id] = Math.min(value, item.remainingReturnSelectionQuantity, 10);
      idempotencyKeyRef.current = null;
      return next;
    });
  }

  return <section className="account-returns-section" aria-labelledby="account-returns-title">
    <div className="account-resource-heading"><div><p className="account-eyebrow">AFTERCARE / SERVICE</p><h3 id="account-returns-title">İade ve değişim merkezi</h3></div><button type="button" onClick={() => void refresh()} disabled={loading || saving || loadingMoreOrders}>Yenile</button></div>
    {message ? <p className="account-resource-message" role="status" aria-live="polite">{message}</p> : null}
    {loading ? <p className="account-resource-empty">İade bilgileri yükleniyor…</p> : requests.length === 0 ? <p className="account-resource-empty">Henüz iade talebin bulunmuyor. Teslimatı doğrulanmış ürünlerin için aşağıdan bir talep oluşturabilirsin.</p> : <div className="account-return-list">
      {requests.map((request) => <article className="account-return-row" key={request.id}>
        <div><strong>{request.order.orderNumber}</strong><small>{new Date(request.createdAt).toLocaleDateString('tr-TR')} · {request.reasonCode} · {resolutionLabels[request.resolutionPreference as keyof typeof resolutionLabels] ?? 'Çözüm tercihi kaydedilmedi'}</small>
          {request.items.map((line, index) => <small key={`${request.id}-${line.orderItem.id}-${index}`}>{line.orderItem.nameSnapshot} · {line.quantity} adet{line.reasonCode ? ` · ${line.reasonCode}` : ''}</small>)}</div>
        <span className={`account-return-status status-${request.status.toLowerCase()}`}>{statusLabels[request.status] ?? 'İncelemede'}</span>
        {request.events?.length ? <ol className="account-return-timeline" aria-label="İade talebi hareketleri">{request.events.map((event) => <li key={event.id}><span className="account-return-timeline-dot" aria-hidden="true" /><div><strong>{event.eventCode === 'REQUESTED' ? 'Talep kaydı oluşturuldu' : (statusLabels[event.eventCode] ?? event.eventCode.replaceAll('_', ' ').toLocaleLowerCase('tr-TR'))}</strong>{event.customerMessage ? <p>{event.customerMessage}</p> : null}<time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString('tr-TR')}</time></div></li>)}</ol> : null}
      </article>)}
    </div>}
    {!loading && deliveredOrders.length > 0 ? <div className="account-return-form">
      <p className="account-eyebrow">NEW AFTERCARE REQUEST</p><h4>Talebini oluştur</h4>
      <p className="account-return-intro">Her ürün için ayrı neden belirtebilirsin. Bu bilgiler, talebin doğru ekibe yönlendirilmesine ve tekrar eden ürün/beden sorunlarının tespitine yardımcı olur.</p>
      <label className="account-return-label">Teslimatı doğrulanmış ürün içeren sipariş
        <select value={selectedOrder?.id ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setSelectedOrderId(event.target.value); setSelectedQuantities({}); setSelectedReasons({}); setSelectedNotes({}); setSelectedConditions({}); idempotencyKeyRef.current = null; }}>
          {deliveredOrders.map((order) => <option key={order.id} value={order.id}>{order.orderNumber}</option>)}
        </select>
      </label>
      {ordersCursor ? <button type="button" className="account-secondary-button" onClick={() => void loadOlderDeliveredOrders()} disabled={loadingMoreOrders || loading || saving}>{loadingMoreOrders ? 'Yükleniyor…' : 'Daha eski teslim edilmiş siparişleri yükle'}</button> : null}
      {selectedOrder && !selectedOrder.items.some((item) => item.remainingReturnSelectionQuantity > 0) ? <p className="account-return-help">Bu siparişin teslim edilmiş adetleri için açık bir iade miktarı kalmamış görünüyor. Kısmi gönderim ve önceki iade talepleri sunucuda birlikte kontrol edilir. Sipariş veya iade kaydında hata olduğunu düşünüyorsan destek ekibine ulaşabilirsin; yasal hakların saklıdır.</p> : null}
      <div className="account-return-items">
        {selectedOrder?.items.map((item) => {
          const remaining = item.remainingReturnSelectionQuantity;
          if (remaining < 1) return null;
          const reason = selectedReasons[item.id] ?? ''; 
          const reasonHelp = reasons.find((entry) => entry.code === reason)?.prompt;
          return <article className="account-return-item-card" key={item.id}>
            <div className="account-return-item-heading"><strong>{item.nameSnapshot}</strong><label>Adet<select aria-label={`${item.nameSnapshot} iade adedi`} value={selectedQuantities[item.id] ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => setQuantity(item, event.target.value)}><option value="">Seç</option>{Array.from({ length: Math.min(10, remaining) }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count}</option>)}</select></label></div>
            <small className="account-return-remaining">Sunucuda doğrulanmış ve henüz talep edilmemiş adet: {remaining}</small>
            <label className="account-return-label">Bu ürün için neden<select required value={reason} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setSelectedReasons((current) => ({ ...current, [item.id]: event.target.value as ReasonCode })); idempotencyKeyRef.current = null; }}><option value="">Neden seç</option>{reasons.map((entry) => <option key={entry.code} value={entry.code}>{entry.label}</option>)}</select></label>
            <p className="account-return-help">{reasonHelp}</p>
            <label className="account-return-label">Ürünün şu anki durumu<select value={selectedConditions[item.id] ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setSelectedConditions((current) => ({ ...current, [item.id]: event.target.value })); idempotencyKeyRef.current = null; }}><option value="">Belirtmek istemiyorum</option><option value="UNOPENED">Açılmadı</option><option value="UNUSED_TAGS_ATTACHED">Kullanılmadı, etiketleri üzerinde</option><option value="TRIED_ON">Yalnızca denendi</option><option value="USED">Kullanıldı</option><option value="DAMAGED_ON_ARRIVAL">Hasarlı teslim edildi</option><option value="PACKAGING_DAMAGED">Ambalajı hasarlı</option></select></label>
            <label className="account-return-label">Ürüne özel açıklama (isteğe bağlı)<textarea maxLength={500} rows={2} value={selectedNotes[item.id] ?? ''} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => { setSelectedNotes((current) => ({ ...current, [item.id]: event.target.value })); idempotencyKeyRef.current = null; }} placeholder="Örn. Omuz bölgesi beklediğimden dar geldi." /></label>
          </article>;
        })}
      </div>
      <label className="account-return-label">Tercih ettiğin çözüm<select value={resolutionPreference} onChange={(event: ChangeEvent<HTMLSelectElement>) => { setResolutionPreference(event.target.value as keyof typeof resolutionLabels); idempotencyKeyRef.current = null; }}>{Object.entries(resolutionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <p className="account-return-help">Tercihin kaydedilir; uygulanabilirlik, ilgili pazarın koşulları, stok ve inceleme sonucuna göre teyit edilir. Mağaza kredisi veya değişim seçmek, yasal iade haklarından vazgeçtiğin anlamına gelmez.</p>
      <label className="account-return-label">Talebinle ilgili ek bilgi (isteğe bağlı)<textarea maxLength={1000} rows={3} value={note} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => { setNote(event.target.value); idempotencyKeyRef.current = null; }} placeholder="Talebini daha iyi anlamamıza yardımcı olacak ek bilgi…" /></label>
      <button type="button" className="account-button" onClick={() => void submit()} disabled={saving || apiBase === null || !selectedOrder || !readyToSubmit}>{saving ? 'Talep gönderiliyor…' : 'İade / değişim talebini gönder'}</button>
      <p className="account-session-note">Talep, gönderildiğinde inceleme kuyruğuna alınır. Bu ekran kargo etiketi, iade onayı, stok girişi veya para transferi başlatmaz. Süre ve uygunluk, siparişin verildiği pazar ve ürün koşulları üzerinden doğrulanır.</p>
    </div> : null}
    {!loading && deliveredOrders.length === 0 ? <p className="account-resource-empty">Şu anda teslimatı taşıyıcı tarafından doğrulanmış bir ürün bulunamadı. Kısmi gönderimlerde yalnızca teslim edildiği doğrulanan ürün adetleri seçilebilir. İlgili yasal hakların saklıdır.</p> : null}
  </section>;
}
