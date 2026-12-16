'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

type SupportMessage = { id: string; authorType: string; body: string; createdAt: string };
type SupportTicket = {
  id: string;
  subject: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  latestMessage?: { body: string; authorType: string; createdAt: string } | null;
};
type SupportTicketDetail = SupportTicket & { messages: SupportMessage[] };

const MAX_RESPONSE_BYTES = 1_000_000;
const MAX_BODY_LENGTH = 5_000;
const MAX_SUBJECT_LENGTH = 240;

async function readJson(response: Response): Promise<unknown> {
  const declaredLength = response.headers.get('content-length');
  if (declaredLength && /^\d+$/.test(declaredLength) && Number(declaredLength) > MAX_RESPONSE_BYTES) return null;
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > MAX_RESPONSE_BYTES) return null;
  try { return JSON.parse(body) as unknown; } catch { return null; }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isMessage(value: unknown): value is SupportMessage {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && (value.authorType === 'CUSTOMER' || value.authorType === 'STAFF' || value.authorType === 'SYSTEM')
    && typeof value.body === 'string' && value.body.length <= MAX_BODY_LENGTH
    && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt));
}

function isTicket(value: unknown): value is SupportTicket {
  if (!isRecord(value)) return false;
  const latest = value.latestMessage;
  return typeof value.id === 'string'
    && typeof value.subject === 'string' && value.subject.length <= MAX_SUBJECT_LENGTH
    && ['OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED'].includes(String(value.status))
    && Number.isSafeInteger(value.priority)
    && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt))
    && typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt))
    && (latest === null || latest === undefined || (isRecord(latest)
      && typeof latest.body === 'string' && latest.body.length <= MAX_BODY_LENGTH
      && ['CUSTOMER', 'STAFF', 'SYSTEM'].includes(String(latest.authorType))
      && typeof latest.createdAt === 'string' && Number.isFinite(Date.parse(latest.createdAt))));
}

function isTicketDetail(value: unknown): value is SupportTicketDetail {
  if (!isTicket(value)) return false;
  const detail = value as SupportTicketDetail;
  return Array.isArray(detail.messages) && detail.messages.length <= 100 && detail.messages.every(isMessage);
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    OPEN: 'Açık', IN_PROGRESS: 'İşlemde', WAITING_CUSTOMER: 'Yanıtın bekleniyor',
    RESOLVED: 'Çözüldü', CLOSED: 'Kapalı',
  };
  return labels[status] ?? 'Durum bilinmiyor';
}

function dateLabel(value: string): string {
  return new Date(value).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function AccountSupport({ apiBase }: { apiBase: string | null }) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState<SupportTicketDetail | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const selectedTicket = useMemo(() => tickets.find((ticket) => ticket.id === selectedId) ?? null, [tickets, selectedId]);

  const refresh = useCallback(async (preferredId?: string) => {
    if (apiBase === null) { setLoading(false); setMessage('Destek servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/support`, {
        credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = await readJson(response);
      if (!response.ok || !Array.isArray(payload) || payload.length > 50 || !payload.every(isTicket)) {
        const error = isRecord(payload) && typeof payload.message === 'string' ? payload.message : 'Destek talepleri doğrulanamadı.';
        throw new Error(error);
      }
      setTickets(payload);
      const nextId = preferredId && payload.some((ticket) => ticket.id === preferredId) ? preferredId : ''; 
      setSelectedId(nextId);
      setMessage('');
      if (!nextId) setDetail(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Destek talepleri yüklenemedi.');
    } finally { setLoading(false); }
  }, [apiBase]);

  const loadDetail = useCallback(async (ticketId: string) => {
    if (apiBase === null) return;
    setSelectedId(ticketId);
    setDetail(null);
    setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/support/${encodeURIComponent(ticketId)}`, {
        credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = await readJson(response);
      if (!response.ok || !isTicketDetail(payload)) {
        const error = isRecord(payload) && typeof payload.message === 'string' ? payload.message : 'Destek konuşması yüklenemedi.';
        throw new Error(error);
      }
      setDetail(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Destek konuşması yüklenemedi.');
    }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (apiBase === null || saving) return;
    const cleanSubject = subject.trim();
    const cleanBody = body.trim();
    if (!cleanSubject || cleanSubject.length > MAX_SUBJECT_LENGTH || !cleanBody || cleanBody.length > MAX_BODY_LENGTH) {
      setMessage('Konu ve mesaj alanlarını kontrol et.'); return;
    }
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/support`, {
        method: 'POST', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ subject: cleanSubject, body: cleanBody }),
      });
      const payload = await readJson(response);
      if (!response.ok || !isRecord(payload) || typeof payload.id !== 'string') {
        const error = isRecord(payload) && typeof payload.message === 'string' ? payload.message : 'Destek talebi oluşturulamadı.';
        throw new Error(error);
      }
      setSubject(''); setBody('');
      await refresh(payload.id);
      await loadDetail(payload.id);
      setMessage('Destek talebin oluşturuldu. Yanıtlar bu bölümde görüntülenecek.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Destek talebi oluşturulamadı.'); }
    finally { setSaving(false); }
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (apiBase === null || !detail || saving || ['RESOLVED', 'CLOSED'].includes(detail.status)) return;
    const cleanReply = reply.trim();
    if (!cleanReply || cleanReply.length > MAX_BODY_LENGTH) { setMessage('Mesajını kontrol et.'); return; }
    setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/support/${encodeURIComponent(detail.id)}/messages`, {
        method: 'POST', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ body: cleanReply }),
      });
      const payload = await readJson(response);
      if (!response.ok || !isMessage(payload)) {
        const error = isRecord(payload) && typeof payload.message === 'string' ? payload.message : 'Mesaj gönderilemedi.';
        throw new Error(error);
      }
      setReply('');
      await refresh(detail.id);
      await loadDetail(detail.id);
      setMessage('Mesajın destek talebine eklendi.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Mesaj gönderilemedi.'); }
    finally { setSaving(false); }
  }

  return <section className="account-support-section">
    <div className="account-resource-heading">
      <div><p className="account-eyebrow">CLIENT CARE</p><h3>Müşteri desteği</h3></div>
      <button type="button" onClick={() => void refresh(selectedId || undefined)} disabled={loading || saving}>Yenile</button>
    </div>
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    {loading ? <p className="account-resource-empty">Destek bilgileri yükleniyor…</p> : <div className="account-support-layout">
      <div className="account-support-list" aria-label="Destek talepleri">
        {tickets.length === 0 ? <p className="account-resource-empty">Henüz destek talebin bulunmuyor.</p> : tickets.map((ticket) => (
          <button type="button" key={ticket.id} className={`account-support-ticket${ticket.id === selectedId ? ' is-selected' : ''}`} onClick={() => void loadDetail(ticket.id)}>
            <span><strong>{ticket.subject}</strong><small>{dateLabel(ticket.updatedAt)}</small></span>
            <span className="account-support-status">{statusLabel(ticket.status)}</span>
          </button>
        ))}
      </div>
      {selectedTicket && detail ? <article className="account-support-conversation">
        <div className="account-support-conversation-heading"><h4>{detail.subject}</h4><span>{statusLabel(detail.status)}</span></div>
        <ol className="account-support-messages">
          {detail.messages.map((item) => <li className={`account-support-message is-${item.authorType.toLowerCase()}`} key={item.id}>
            <div><strong>{item.authorType === 'CUSTOMER' ? 'Sen' : item.authorType === 'STAFF' ? 'ATLASEN Destek' : 'Sistem'}</strong><time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time></div>
            <p>{item.body}</p>
          </li>)}
        </ol>
        {!['RESOLVED', 'CLOSED'].includes(detail.status) ? <form className="account-support-reply" onSubmit={sendReply}>
          <label htmlFor="support-reply">Yanıtın</label>
          <textarea id="support-reply" rows={4} maxLength={MAX_BODY_LENGTH} value={reply} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setReply(event.target.value)} required />
          <button type="submit" className="account-button" disabled={saving || !reply.trim()}>{saving ? 'Gönderiliyor…' : 'Yanıt gönder'}</button>
        </form> : <p className="account-session-note">Bu talep kapatılmış veya çözülmüş. Yeni konu için yeni bir destek talebi oluşturabilirsin.</p>}
      </article> : selectedId ? <p className="account-resource-empty">Konuşma yükleniyor…</p> : null}
    </div>}
    <form className="account-support-create" onSubmit={createTicket}>
      <p className="account-eyebrow">NEW REQUEST</p><h4>Yeni destek talebi</h4>
      <label htmlFor="support-subject">Konu</label>
      <input id="support-subject" value={subject} onChange={(event: ChangeEvent<HTMLInputElement>) => setSubject(event.target.value)} maxLength={MAX_SUBJECT_LENGTH} required />
      <label htmlFor="support-body">Mesajın</label>
      <textarea id="support-body" value={body} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setBody(event.target.value)} maxLength={MAX_BODY_LENGTH} rows={5} required />
      <button type="submit" className="account-button" disabled={saving || !subject.trim() || !body.trim()}>{saving ? 'Talep oluşturuluyor…' : 'Destek talebi oluştur'}</button>
      <p className="account-session-note">Şimdilik bu bölüm müşteri talebi ve mesaj geçmişini yönetir. Personel ataması, SLA, dosya eki ve e-posta bildirimleri henüz etkin değildir.</p>
    </form>
  </section>;
}
