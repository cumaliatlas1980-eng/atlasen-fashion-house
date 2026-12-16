'use client';

import { useCallback, useEffect, useState } from 'react';

type BenefitFlags = {
  earlyAccess: boolean; exclusiveCollections: boolean; privateEvents: boolean;
  prioritySupport: boolean; personalStyling: boolean; birthdayGift: boolean; complimentaryGiftWrap: boolean;
};
type Membership = {
  status: 'ACTIVE'; validFrom: string; validUntil: string | null;
  tier: { code: string; name: string; annualSpendThresholdMinor: string; benefits: { flags: BenefitFlags; custom: string[] } };
};
const benefitLabels: Array<[keyof BenefitFlags, string]> = [
  ['earlyAccess', 'Koleksiyonlara erken erişim'],
  ['exclusiveCollections', 'Özel koleksiyon erişimi'],
  ['privateEvents', 'Özel etkinlik davetleri'],
  ['prioritySupport', 'Öncelikli müşteri desteği'],
  ['personalStyling', 'Kişisel stil danışmanlığı'],
  ['birthdayGift', 'Doğum günü hediyesi'],
  ['complimentaryGiftWrap', 'Ücretsiz hediye paketi'],
];

function isMembership(value: unknown): value is Membership {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const root = value as Record<string, unknown>;
  if (root.status !== 'ACTIVE' || typeof root.validFrom !== 'string' || !Number.isFinite(Date.parse(root.validFrom))
    || !(root.validUntil === null || (typeof root.validUntil === 'string' && Number.isFinite(Date.parse(root.validUntil))))
    || !root.tier || typeof root.tier !== 'object' || Array.isArray(root.tier)) return false;
  const tier = root.tier as Record<string, unknown>;
  if (typeof tier.code !== 'string' || tier.code.length > 40 || typeof tier.name !== 'string' || tier.name.length > 100
   
    || !tier.benefits || typeof tier.benefits !== 'object' || Array.isArray(tier.benefits)) return false;
  const benefits = tier.benefits as Record<string, unknown>;
  if (!benefits.flags || typeof benefits.flags !== 'object' || Array.isArray(benefits.flags) || !Array.isArray(benefits.custom) || benefits.custom.length > 8) return false;
  const flags = benefits.flags as Record<string, unknown>;
  return benefitLabels.every(([key]) => typeof flags[key] === 'boolean')
    && benefits.custom.every((entry) => typeof entry === 'string' && entry.length > 0 && entry.length <= 120);
}

export function AccountMembership({ apiBase }: { apiBase: string | null }) {
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const refresh = useCallback(async () => {
    if (apiBase === null) { setLoading(false); setMessage('Üyelik servisi yapılandırılmamış.'); return; }
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/customers/me/membership`, { credentials: 'include', cache: 'no-store' });
      const text = await response.text();
      if (new TextEncoder().encode(text).byteLength > 100_000) throw new Error('Üyelik yanıtı beklenenden büyük.');
      let payload: unknown;
      try { payload = JSON.parse(text) as unknown; } catch { throw new Error('Üyelik yanıtı doğrulanamadı.'); }
      if (!response.ok) throw new Error('Üyelik bilgisi şu anda alınamıyor.');
      if (payload === null) setMembership(null);
      else if (isMembership(payload)) setMembership(payload);
      else throw new Error('Üyelik bilgisi beklenen biçimde değil.');
      setMessage('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Üyelik bilgisi yüklenemedi.'); }
    finally { setLoading(false); }
  }, [apiBase]);
  useEffect(() => { void refresh(); }, [refresh]);

  return <section className="account-membership-section">
    <div className="account-resource-heading"><div><p className="account-eyebrow">THE ATLASEN CLUB</p><h3>Üyelik</h3></div><button type="button" onClick={() => void refresh()} disabled={loading}>Yenile</button></div>
    {message ? <p className="account-resource-message" role="status">{message}</p> : null}
    {loading ? <p className="account-resource-empty">Üyelik bilgisi yükleniyor…</p> : membership ? <article className="account-membership-card">
      <p className="account-eyebrow">{membership.tier.code}</p><h4>{membership.tier.name}</h4>
      <p className="account-membership-period">Başlangıç: {new Date(membership.validFrom).toLocaleDateString('tr-TR')} · Bitiş: {membership.validUntil ? new Date(membership.validUntil).toLocaleDateString('tr-TR') : 'Süre sınırı yok'}</p>
      <h5>Aktif avantajların</h5>
      <ul>{benefitLabels.filter(([key]) => membership.tier.benefits.flags[key]).map(([key, label]) => <li key={key}>{label}</li>)}
        {membership.tier.benefits.custom.map((benefit, index) => <li key={`${index}-${benefit}`}>{benefit}</li>)}</ul>
      {benefitLabels.every(([key]) => !membership.tier.benefits.flags[key]) && membership.tier.benefits.custom.length === 0 ? <p className="account-resource-empty">Bu üyelik seviyesi için tanımlanmış görüntülenebilir bir avantaj bulunmuyor.</p> : null}
    </article> : <p className="account-resource-empty">Şu anda aktif bir ATLASEN üyelik seviyesi hesabına tanımlı değil.</p>}
    <p className="account-session-note">Bu alan yalnızca tanımlanmış üyelik seviyesini ve avantajları görüntüler. Puan kazanma, puan harcama, hediye/ödül bakiyesi ve otomatik seviye yükseltme henüz etkin değildir.</p>
  </section>;
}
