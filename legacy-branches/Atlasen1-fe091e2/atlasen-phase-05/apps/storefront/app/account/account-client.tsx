'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AccountResources } from './account-resources';
import { AccountSessions } from './account-sessions';
import { AccountWishlist } from './account-wishlist';
import { AccountReturns } from './account-returns';
import { AccountSupport } from './account-support';
import { AccountReviews } from './account-reviews';
import { AccountMembership } from './account-membership';

type User = { id: string; customerId: string; email: string; firstName: string | null; lastName: string | null };

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function AccountClient({ apiBase }: { apiBase: string | null }) {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(apiBase !== null ? '' : 'Kimlik doğrulama servisi yapılandırılmamış.');

  const refreshSession = useCallback(async () => {
    if (apiBase === null) { setBusy(false); setUser(null); return; }
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/me`, { credentials: 'include', cache: 'no-store' });
      const payload = await readJson(response);
      const account = payload.user as User | undefined;
      setUser(response.ok && account && typeof account.email === 'string' ? account : null);
    } catch {
      setUser(null);
      setMessage('Kimlik doğrulama servisine şu anda ulaşılamıyor.');
    } finally {
      setBusy(false);
    }
  }, [apiBase]);

  useEffect(() => { void refreshSession(); }, [refreshSession]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    if (apiBase === null) { setMessage('Kimlik doğrulama servisi yapılandırılmamış.'); setSubmitting(false); return; }
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        setMessage(typeof payload.message === 'string' ? payload.message : 'Giriş yapılamadı. Bilgilerini kontrol et.');
        return;
      }
      setPassword('');
      await refreshSession();
    } catch {
      setMessage('Kimlik doğrulama servisine şu anda ulaşılamıyor.');
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    setSubmitting(true);
    setMessage('');
    if (apiBase === null) { setMessage('Kimlik doğrulama servisi yapılandırılmamış.'); setSubmitting(false); return; }
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/logout`, {
        method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: '{}',
      });
      if (!response.ok) setMessage('Oturum kapatılamadı.');
      await refreshSession();
    } catch {
      setMessage('Oturum servisine şu anda ulaşılamıyor.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="account-panel" aria-live="polite">
      {busy ? <p>Oturum kontrol ediliyor…</p> : user ? (
        <div className="account-signed-in">
          <p className="account-eyebrow">CUSTOMER ACCOUNT</p>
          <h2>Hoş geldin{user.firstName ? `, ${user.firstName}` : ''}.</h2>
          <p>{user.email}</p>
          <button type="button" className="account-button account-button-secondary" onClick={logout} disabled={submitting}>
            {submitting ? 'İşleniyor…' : 'Güvenli çıkış yap'}
          </button>
          <AccountResources apiBase={apiBase} />
          <AccountWishlist apiBase={apiBase} />
          <AccountReturns apiBase={apiBase} />
          <AccountSupport apiBase={apiBase} />
          <AccountReviews apiBase={apiBase} />
          <AccountMembership apiBase={apiBase} />
          <AccountSessions apiBase={apiBase} />
        </div>
      ) : (
        <form className="account-form" onSubmit={submit}>
          <p className="account-eyebrow">CUSTOMER ACCESS</p>
          <h2>Üyeliğine giriş yap.</h2>
          <p className="account-intro">Yalnızca aktif ve e-posta adresi doğrulanmış müşteri hesapları giriş yapabilir.</p>
          <label htmlFor="account-email">E-posta adresi</label>
          <input id="account-email" type="email" autoComplete="email" maxLength={320} required value={email} onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)} />
          <label htmlFor="account-password">Şifre</label>
          <input id="account-password" type="password" autoComplete="current-password" maxLength={128} required value={password} onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)} />
          {message ? <p className="account-message" role="alert">{message}</p> : null}
          <button type="submit" className="account-button" disabled={submitting}>
            {submitting ? 'Doğrulanıyor…' : 'Giriş yap'}
          </button>
          <p className="account-note">Yeni üyelik oluşturma ve şifre sıfırlama akışları henüz açılmadı. Giriş, ATLASEN API'si üzerinden güvenli oturum çereziyle yürütülür.</p>
        </form>
      )}
    </section>
  );
}
