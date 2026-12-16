'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';

type Preferences = { analytics: boolean; personalization: boolean; marketing: boolean };
type ConsentPayload = Preferences & { hasDecision: boolean; policyVersion: string; essential: true };

const DEFAULTS: Preferences = { analytics: false, personalization: false, marketing: false };

function isConsentPayload(value: unknown): value is ConsentPayload {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.analytics === 'boolean'
    && typeof item.personalization === 'boolean'
    && typeof item.marketing === 'boolean'
    && typeof item.hasDecision === 'boolean'
    && typeof item.policyVersion === 'string'
    && item.policyVersion.length <= 40
    && item.essential === true;
}

async function readConsent(response: Response): Promise<ConsentPayload | null> {
  try {
    const value: unknown = await response.json();
    return isConsentPayload(value) ? value : null;
  } catch {
    return null;
  }
}

export function CookieConsent({ apiBase }: { apiBase: string | null }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULTS);
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [policyVersion, setPolicyVersion] = useState('');
  const consentEndpoint = apiBase ? `${apiBase}/api/v1/consent` : '/api/v1/consent';

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(consentEndpoint, {
        credentials: 'include', cache: 'no-store', headers: { accept: 'application/json' },
      });
      const payload = response.ok ? await readConsent(response) : null;
      if (!payload) throw new Error('Çerez tercihleri şu anda okunamıyor.');
      setPreferences({ analytics: payload.analytics, personalization: payload.personalization, marketing: payload.marketing });
      setPolicyVersion(payload.policyVersion);
      setVisible(!payload.hasDecision);
      setMessage('');
    } catch {
      setVisible(true);
      setMessage('Tercih servisine ulaşılamadı. Tercihin kaydedilene kadar zorunlu olmayan izleme araçları devre dışı kalır.');
    } finally {
      setLoading(false);
    }
  }, [consentEndpoint]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function save(next: Preferences) {
    if (saving || loading) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await fetch(consentEndpoint, {
        method: 'PUT', credentials: 'include', cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(next),
      });
      const payload = response.ok ? await readConsent(response) : null;
      if (!payload) throw new Error('Tercihlerin kaydedilemedi. Lütfen yeniden dene.');
      setPreferences(next);
      setPolicyVersion(payload.policyVersion);
      setVisible(false);
      setSettingsOpen(false);
      setMessage('Tercihlerin kaydedildi.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Tercihlerin kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  function setPreference(key: keyof Preferences, value: boolean) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  if (loading && !visible) return null;
  if (!visible && !settingsOpen) {
    return <button type="button" className="cookie-preferences-trigger" onClick={() => setSettingsOpen(true)}>Çerez tercihleri</button>;
  }

  return <>
    {(visible || settingsOpen) && <div className="cookie-consent-backdrop" aria-hidden="true" />}
    <section className="cookie-consent-panel" role="dialog" aria-modal="false" aria-labelledby="cookie-consent-title" aria-describedby="cookie-consent-description">
      <div className="cookie-consent-heading"><span>ATLASEN / PRIVACY</span><span>COOKIE SETTINGS</span></div>
      <h2 id="cookie-consent-title">Tercihlerin sana ait.</h2>
      <p id="cookie-consent-description">Siteyi çalıştırmak için zorunlu çerezler kullanılır. Analitik, kişiselleştirme ve pazarlama amaçlı isteğe bağlı kategoriler ayrı ayrı kontrol edilir. Zorunlu çerezler kapatılamaz; isteğe bağlı kategoriler varsayılan olarak kapalıdır.</p>

      <div className="cookie-consent-options">
        <div className="cookie-consent-option"><div><strong>Zorunlu</strong><small>Oturum, güvenlik ve sepet gibi temel işlevler.</small></div><span className="cookie-consent-always">HER ZAMAN AÇIK</span></div>
        <label className="cookie-consent-option"><span><strong>Analitik</strong><small>Site kullanımını ölçmek için; yalnızca onay sonrası.</small></span><input type="checkbox" checked={preferences.analytics} onChange={(event: ChangeEvent<HTMLInputElement>) => setPreference('analytics', event.target.checked)} disabled={saving} /></label>
        <label className="cookie-consent-option"><span><strong>Kişiselleştirme</strong><small>İçerik ve ürün keşif deneyimini uyarlamak için.</small></span><input type="checkbox" checked={preferences.personalization} onChange={(event: ChangeEvent<HTMLInputElement>) => setPreference('personalization', event.target.checked)} disabled={saving} /></label>
        <label className="cookie-consent-option"><span><strong>Pazarlama</strong><small>Reklam ve kampanya ölçümü için; yalnızca onay sonrası.</small></span><input type="checkbox" checked={preferences.marketing} onChange={(event: ChangeEvent<HTMLInputElement>) => setPreference('marketing', event.target.checked)} disabled={saving} /></label>
      </div>

      {message ? <p className="cookie-consent-message" role="status">{message}</p> : null}
      <div className="cookie-consent-actions">
        <button type="button" className="cookie-button cookie-button-primary" onClick={() => void save({ analytics: true, personalization: true, marketing: true })} disabled={saving || loading}>{saving ? 'Kaydediliyor…' : 'Tümünü kabul et'}</button>
        <button type="button" className="cookie-button" onClick={() => void save(DEFAULTS)} disabled={saving || loading}>Yalnızca zorunlu</button>
        <button type="button" className="cookie-button" onClick={() => void save(preferences)} disabled={saving || loading}>Seçimlerimi kaydet</button>
        {settingsOpen && !visible ? <button type="button" className="cookie-button cookie-button-close" onClick={() => setSettingsOpen(false)} disabled={saving}>Kapat</button> : null}
      </div>
      <div className="cookie-consent-foot"><a href="/privacy">Gizlilik bilgileri</a><span>{policyVersion || 'Tercih politikası taslak sürüm'}</span></div>
    </section>
  </>;
}
