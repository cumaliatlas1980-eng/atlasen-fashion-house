'use client';

import { useCallback, useEffect, useState } from 'react';

type AccountSession = {
  id: string;
  userAgent: string | null;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  isCurrent: boolean;
};

async function readPayload(response: Response): Promise<unknown> {
  try { return await response.json(); } catch { return null; }
}

function isSession(value: unknown): value is AccountSession {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && (typeof item.userAgent === 'string' || item.userAgent === null)
    && typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt))
    && typeof item.lastSeenAt === 'string' && Number.isFinite(Date.parse(item.lastSeenAt))
    && typeof item.expiresAt === 'string' && Number.isFinite(Date.parse(item.expiresAt))
    && typeof item.isCurrent === 'boolean';
}

function describeAgent(userAgent: string | null): string {
  if (!userAgent) return 'Cihaz bilgisi paylaşılmadı';
  const browser = /Edg\//.test(userAgent) ? 'Microsoft Edge'
    : /Firefox\//.test(userAgent) ? 'Mozilla Firefox'
      : /Chrome\//.test(userAgent) ? 'Google Chrome'
        : /Safari\//.test(userAgent) && !/Chrome\//.test(userAgent) ? 'Safari'
          : 'Bilinmeyen tarayıcı';
  const device = /Android|iPhone|iPad|Mobile/i.test(userAgent) ? 'Mobil cihaz'
    : /Windows|Macintosh|Linux/i.test(userAgent) ? 'Masaüstü cihaz'
      : 'Cihaz türü belirlenemedi';
  return `${browser} · ${device}`;
}

function dateLabel(value: string): string {
  return new Date(value).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function AccountSessions({ apiBase }: { apiBase: string | null }) {
  const [sessions, setSessions] = useState<AccountSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('Oturum servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/sessions`, { credentials: 'include', cache: 'no-store' });
      const payload = await readPayload(response);
      if (!response.ok || !Array.isArray(payload) || !payload.every(isSession)) throw new Error('Oturumlar doğrulanamadı.');
      setSessions(payload);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Oturumlar yüklenemedi.');
    } finally { setLoading(false); }
  }, [apiBase]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function revoke(session: AccountSession) {
    if (apiBase === null || busyId) return;
    setBusyId(session.id); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/sessions/${encodeURIComponent(session.id)}`, {
        method: 'DELETE', credentials: 'include', cache: 'no-store',
      });
      if (!response.ok) throw new Error('Oturum sonlandırılamadı.');
      if (session.isCurrent) {
        window.location.reload();
        return;
      }
      await refresh();
      setMessage('Seçilen cihazın oturumu kapatıldı.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Oturum sonlandırılamadı.');
    } finally { setBusyId(null); }
  }

  return <section className="account-session-section">
    <div className="account-resource-heading"><div><p className="account-eyebrow">ACCOUNT SECURITY</p><h3>Aktif oturumlar</h3></div><button type="button" onClick={() => void refresh()} disabled={loading || !!busyId}>Yenile</button></div>
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    {loading ? <p className="account-resource-empty">Oturumlar yükleniyor…</p> : sessions.length === 0 ? <p className="account-resource-empty">Aktif oturum bulunamadı.</p> : <div className="account-session-list">
      {sessions.map((session) => <article className="account-session-row" key={session.id}>
        <div className="account-session-info"><strong>{describeAgent(session.userAgent)} {session.isCurrent ? <span className="account-session-current">BU CİHAZ</span> : null}</strong><small>Son etkinlik: {dateLabel(session.lastSeenAt)}</small><small>Oluşturulma: {dateLabel(session.createdAt)}</small></div>
        <button type="button" onClick={() => void revoke(session)} disabled={!!busyId}>{busyId === session.id ? 'Kapatılıyor…' : 'Oturumu kapat'}</button>
      </article>)}
    </div>}
    <p className="account-session-note">IP adresleri bu ekranda gösterilmez. Şüpheli bir cihaz görürsen ilgili oturumu sonlandır.</p>
  </section>;
}
