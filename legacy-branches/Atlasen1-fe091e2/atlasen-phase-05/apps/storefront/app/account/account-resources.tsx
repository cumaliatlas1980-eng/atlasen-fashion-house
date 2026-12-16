'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { formatMoneyMinor } from '../../lib/format-money';

type Address = {
  id: string; label: string | null; firstName: string; lastName: string; phone: string | null;
  countryCode: string; city: string; district: string | null; postalCode: string | null;
  addressLine1: string; addressLine2: string | null; isDefault: boolean;
};
type OrderShipmentEvent = { id: string; eventCode: string; label: string; occurredAt: string };
type OrderShipment = {
  id: string; carrier: string; trackingNumber: string | null; trackingUrl: string | null; status: string; createdAt: string;
  items: Array<{ quantity: number; orderItem: { id: string; nameSnapshot: string; skuSnapshot: string } }>;
  events: OrderShipmentEvent[];
};
type OrderSummary = {
  id: string; orderNumber: string; status: string; currency: string; totalMinor: string;
  createdAt: string; items: Array<{ id: string; nameSnapshot: string; quantity: number }>;
  shipments: Array<{ status: string }>;
};
type OrderDetail = {
  id: string; orderNumber: string; shipments: OrderShipment[];
};

const emptyAddress = {
  label: '', firstName: '', lastName: '', phone: '', countryCode: 'TR', city: '',
  district: '', postalCode: '', addressLine1: '', addressLine2: '', isDefault: false,
};

async function readJson(response: Response): Promise<unknown> {
  const length = response.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > 1_000_000) return null;
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > 1_000_000) return null;
  try { return JSON.parse(body) as unknown; } catch { return null; }
}

function isAddress(value: unknown): value is Address {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.firstName === 'string' && typeof item.lastName === 'string'
    && typeof item.countryCode === 'string' && typeof item.city === 'string' && typeof item.addressLine1 === 'string'
    && typeof item.isDefault === 'boolean';
}

function isOrder(value: unknown): value is OrderSummary {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.orderNumber === 'string' && typeof item.status === 'string'
    && typeof item.currency === 'string' && typeof item.totalMinor === 'string' && /^\d{1,30}$/.test(item.totalMinor)
    && typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt))
    && Array.isArray(item.items) && item.items.every((line) => !!line && typeof line === 'object'
      && typeof (line as Record<string, unknown>).id === 'string'
      && typeof (line as Record<string, unknown>).nameSnapshot === 'string'
      && Number.isSafeInteger((line as Record<string, unknown>).quantity)
      && Number((line as Record<string, unknown>).quantity) >= 1)
    && Array.isArray(item.shipments) && item.shipments.every((shipment) => !!shipment && typeof shipment === 'object'
      && typeof (shipment as Record<string, unknown>).status === 'string');
}

function isOrderDetail(value: unknown): value is OrderDetail {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.orderNumber !== 'string' || !Array.isArray(item.shipments)) return false;
  return item.shipments.every((candidate) => {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
    const shipment = candidate as Record<string, unknown>;
    const validNullableString = (entry: unknown) => entry === null || typeof entry === 'string';
    if (typeof shipment.id !== 'string' || typeof shipment.carrier !== 'string' || typeof shipment.status !== 'string'
      || typeof shipment.createdAt !== 'string' || !Number.isFinite(Date.parse(shipment.createdAt))
      || !validNullableString(shipment.trackingNumber) || !validNullableString(shipment.trackingUrl)
      || !Array.isArray(shipment.items) || !Array.isArray(shipment.events)) return false;
    const validItems = shipment.items.every((line) => !!line && typeof line === 'object' && !Array.isArray(line)
      && Number.isSafeInteger((line as Record<string, unknown>).quantity) && Number((line as Record<string, unknown>).quantity) > 0
      && !!(line as Record<string, unknown>).orderItem && typeof (line as Record<string, unknown>).orderItem === 'object'
      && typeof ((line as Record<string, unknown>).orderItem as Record<string, unknown>).id === 'string'
      && typeof ((line as Record<string, unknown>).orderItem as Record<string, unknown>).nameSnapshot === 'string');
    const validEvents = shipment.events.every((event) => !!event && typeof event === 'object' && !Array.isArray(event)
      && typeof (event as Record<string, unknown>).id === 'string'
      && typeof (event as Record<string, unknown>).eventCode === 'string'
      && typeof (event as Record<string, unknown>).label === 'string'
      && typeof (event as Record<string, unknown>).occurredAt === 'string'
      && Number.isFinite(Date.parse((event as Record<string, unknown>).occurredAt as string)));
    return validItems && validEvents;
  });
}

export function AccountResources({ apiBase }: { apiBase: string | null }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [orderDetails, setOrderDetails] = useState<Record<string, OrderDetail>>({});
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [trackingLoadingOrderId, setTrackingLoadingOrderId] = useState<string | null>(null);
  const [trackingErrors, setTrackingErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState(emptyAddress);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('Hesap API adresi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const [addressResponse, orderResponse] = await Promise.all([
        fetch(`${apiBase}/api/v1/customers/me/addresses`, { credentials: 'include', cache: 'no-store' }),
        fetch(`${apiBase}/api/v1/customers/me/orders`, { credentials: 'include', cache: 'no-store' }),
      ]);
      const [addressPayload, orderPayload] = await Promise.all([readJson(addressResponse), readJson(orderResponse)]);
      if (!addressResponse.ok || !Array.isArray(addressPayload) || !addressPayload.every(isAddress)) {
        throw new Error('Adres bilgileri doğrulanamadı.');
      }
      if (!orderResponse.ok || !Array.isArray(orderPayload) || !orderPayload.every(isOrder)) {
        throw new Error('Sipariş geçmişi doğrulanamadı.');
      }
      setAddresses(addressPayload);
      setOrders(orderPayload);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Hesap verileri yüklenemedi.');
    } finally { setLoading(false); }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function toggleOrderTracking(orderId: string) {
    if (apiBase === null || trackingLoadingOrderId) return;
    if (expandedOrderId === orderId) { setExpandedOrderId(null); return; }
    setExpandedOrderId(orderId);
    setTrackingErrors((previous) => ({ ...previous, [orderId]: '' }));
    if (orderDetails[orderId]) return;
    setTrackingLoadingOrderId(orderId);
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/orders/${encodeURIComponent(orderId)}`, {
        credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = await readJson(response);
      if (!response.ok || !isOrderDetail(payload) || payload.id !== orderId) {
        throw new Error('Gönderi ayrıntıları doğrulanamadı. Lütfen tekrar dene.');
      }
      setOrderDetails((previous) => ({ ...previous, [orderId]: payload }));
    } catch (error) {
      setTrackingErrors((previous) => ({ ...previous, [orderId]: error instanceof Error ? error.message : 'Gönderi bilgileri yüklenemedi.' }));
    } finally { setTrackingLoadingOrderId(null); }
  }

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (apiBase === null || saving) return;
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/addresses`, {
        method: 'POST', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await readJson(response);
      if (!response.ok || !isAddress(payload)) {
        const data = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
        throw new Error(typeof data.message === 'string' ? data.message : 'Adres kaydedilemedi.');
      }
      setForm(emptyAddress);
      await refresh();
      setMessage('Adres güvenli şekilde kaydedildi.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Adres kaydedilemedi.'); }
    finally { setSaving(false); }
  }

  async function setDefault(addressId: string) {
    if (apiBase === null || saving) return;
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`, {
        method: 'PATCH', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!response.ok) throw new Error('Varsayılan adres değiştirilemedi.');
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Varsayılan adres değiştirilemedi.'); }
    finally { setSaving(false); }
  }

  async function deleteAddress(addressId: string) {
    if (apiBase === null || saving) return;
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`, {
        method: 'DELETE', credentials: 'include', cache: 'no-store',
      });
      if (!response.ok) throw new Error('Adres silinemedi.');
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Adres silinemedi.'); }
    finally { setSaving(false); }
  }

  function updateField<K extends keyof typeof emptyAddress>(key: K, value: (typeof emptyAddress)[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  return <section className="account-resources">
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    <div className="account-resource-section">
      <div className="account-resource-heading"><div><p className="account-eyebrow">DELIVERY DETAILS</p><h3>Kayıtlı adresler</h3></div><span>{addresses.length}/10</span></div>
      {loading ? <p className="account-resource-empty">Adresler yükleniyor…</p> : addresses.length === 0 ? <p className="account-resource-empty">Henüz kayıtlı adres bulunmuyor.</p> : <div className="account-address-grid">
        {addresses.map((address) => <article className="account-address-card" key={address.id}>
          <div className="account-address-card-top"><strong>{address.label || `${address.firstName} ${address.lastName}`}</strong>{address.isDefault ? <span>VARSAYILAN</span> : null}</div>
          <p>{address.firstName} {address.lastName}<br />{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}<br />{address.district ? `${address.district}, ` : ''}{address.city} {address.postalCode || ''}<br />{address.countryCode}{address.phone ? ` · ${address.phone}` : ''}</p>
          <div className="account-address-actions">{!address.isDefault ? <button type="button" onClick={() => void setDefault(address.id)} disabled={saving}>Varsayılan yap</button> : null}<button type="button" onClick={() => void deleteAddress(address.id)} disabled={saving}>Sil</button></div>
        </article>)}
      </div>}
      <form className="account-address-form" onSubmit={addAddress}>
        <p className="account-eyebrow">NEW ADDRESS</p><h4>Yeni adres ekle</h4>
        <div className="account-address-fields">
          <label>Adres adı<input maxLength={80} value={form.label} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('label', event.target.value)} placeholder="Ev, İş…" /></label>
          <label>Ad<input required maxLength={100} value={form.firstName} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('firstName', event.target.value)} /></label>
          <label>Soyad<input required maxLength={100} value={form.lastName} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('lastName', event.target.value)} /></label>
          <label>Telefon<input maxLength={32} value={form.phone} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('phone', event.target.value)} placeholder="+90…" /></label>
          <label>Ülke kodu<input required minLength={2} maxLength={2} pattern="[A-Za-z]{2}" value={form.countryCode} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('countryCode', event.target.value.toUpperCase())} /></label>
          <label>Şehir<input required maxLength={120} value={form.city} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('city', event.target.value)} /></label>
          <label>İlçe<input maxLength={120} value={form.district} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('district', event.target.value)} /></label>
          <label>Posta kodu<input maxLength={24} value={form.postalCode} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('postalCode', event.target.value)} /></label>
          <label className="account-address-wide">Adres satırı 1<input required maxLength={255} value={form.addressLine1} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('addressLine1', event.target.value)} /></label>
          <label className="account-address-wide">Adres satırı 2<input maxLength={255} value={form.addressLine2} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('addressLine2', event.target.value)} /></label>
        </div>
        <label className="account-default-checkbox"><input type="checkbox" checked={form.isDefault} onChange={(event: ChangeEvent<HTMLInputElement>) => updateField('isDefault', event.target.checked)} /> Varsayılan teslimat adresi yap</label>
        <button type="submit" className="account-button" disabled={saving || loading || addresses.length >= 10 || apiBase === null}>{saving ? 'Kaydediliyor…' : 'Adresi kaydet'}</button>
      </form>
    </div>
    <div className="account-resource-section">
      <div className="account-resource-heading"><div><p className="account-eyebrow">ORDER HISTORY</p><h3>Sipariş geçmişi</h3></div><span>{orders.length} kayıt</span></div>
      {loading ? <p className="account-resource-empty">Siparişler yükleniyor…</p> : orders.length === 0 ? <p className="account-resource-empty">Bu hesapta henüz sipariş bulunmuyor.</p> : <div className="account-order-list">
        {orders.map((order) => <article key={order.id} className="account-order-card">
          <div className="account-order-row"><div><strong>{order.orderNumber}</strong><span>{new Date(order.createdAt).toLocaleDateString('tr-TR')}</span><small>{order.items.reduce((sum, item) => sum + item.quantity, 0)} ürün · {order.status}</small></div><strong>{formatMoneyMinor(order.totalMinor, order.currency, 'tr-TR')}</strong></div>
          {order.shipments.length > 0 ? <button type="button" className="account-order-track-toggle" onClick={() => void toggleOrderTracking(order.id)} aria-expanded={expandedOrderId === order.id} aria-controls={`tracking-${order.id}`} disabled={trackingLoadingOrderId !== null && trackingLoadingOrderId !== order.id}>
            {trackingLoadingOrderId === order.id ? 'Gönderi bilgileri yükleniyor…' : expandedOrderId === order.id ? 'Gönderi ayrıntılarını gizle' : `${order.shipments.length} gönderiyi takip et`}
          </button> : <small className="account-order-no-shipment">Henüz sevkiyat kaydı bulunmuyor.</small>}
          {expandedOrderId === order.id ? <div className="account-order-tracking" id={`tracking-${order.id}`}>
            {trackingErrors[order.id] ? <p className="account-resource-message" role="alert">{trackingErrors[order.id]}</p> : null}
            {!trackingErrors[order.id] && !orderDetails[order.id] && trackingLoadingOrderId === order.id ? <p className="account-resource-empty">Paket hareketleri yükleniyor…</p> : null}
            {orderDetails[order.id]?.shipments.map((shipment) => <section className="account-tracking-shipment" key={shipment.id}>
              <div className="account-tracking-heading"><div><strong>{shipment.carrier}</strong><small>{shipment.trackingNumber ? `Takip no: ${shipment.trackingNumber}` : 'Takip numarası henüz paylaşılmadı'}</small></div><span>{shipment.status.replaceAll('_', ' ')}</span></div>
              <ul className="account-tracking-items">{shipment.items.map((line) => <li key={line.orderItem.id}>{line.orderItem.nameSnapshot} · {line.quantity} adet</li>)}</ul>
              {shipment.events.length ? <ol className="account-tracking-timeline">{shipment.events.map((event) => <li key={event.id}><span className="account-tracking-dot" aria-hidden="true"/><div><strong>{event.label}</strong><time dateTime={event.occurredAt}>{new Date(event.occurredAt).toLocaleString('tr-TR')}</time></div></li>)}</ol> : <p className="account-resource-empty">Taşıyıcıdan henüz hareket bilgisi ulaşmadı.</p>}
              {shipment.trackingUrl ? <a className="account-tracking-link" href={shipment.trackingUrl} target="_blank" rel="noopener noreferrer">Taşıyıcı sitesinde takip et ↗</a> : <small className="account-order-no-shipment">Harici takip bağlantısı doğrulanmadığı için gösterilmiyor.</small>}
            </section>)}
          </div> : null}
        </article>)}
      </div>}
    </div>
  </section>;
}
