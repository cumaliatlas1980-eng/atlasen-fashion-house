# ATLASEN ortam değişkenleri

Tek yerel entegrasyon dosyası: `SETUP-KIT/private-config/.env`. Başlangıç şablonu aynı klasördeki `.env.example` dosyasıdır.

- Kopyala: `SETUP-KIT/private-config/.env.example` → `SETUP-KIT/private-config/.env`
- Kontrol: `pnpm env:check`
- Gerçek sırlar Git'e commit edilmez.
- Vercel Production ve Preview değişkenleri Vercel Project Settings'te ayrı ayrı tanımlanır; yerel `.env` dosyası Vercel'e otomatik yüklenmez.

## Güvenli varsayılanlar

| Değişken | Kullanım | Varsayılan |
|---|---|---|
| `DATABASE_URL` | PostgreSQL/Neon bağlantısı | Yerelde manuel gir; Production Vercel Secret |
| `SESSION_SECRET` | Session/kimlik güvenliği | En az 32 random byte; her ortamda ayrı |
| `CORS_ALLOWED_ORIGINS` | İzinli browser origin'leri | Sadece gerçek storefront/admin |
| `TRUST_PROXY_HOPS` | Reverse proxy zinciri | `0`, yalnızca doğrulanmış topolojiye göre değiştir |
| `PAYMENT_PROVIDER` | Ödeme adaptörü | `disabled` |
| `PAYMENT_LIVE_APPROVED` | Canlı tahsilat ikinci kapısı | `false` |
| `SHIPPING_PROVIDER` | Kargo adaptörü | `disabled` |
| `EMAIL_PROVIDER` | E-posta adaptörü | `disabled` |
| `OBJECT_STORAGE_PROVIDER` | Medya saklama | `disabled` |
| `POSTHOG_CAPTURE_ENABLED` | Analitik toplama | `false`; consent gating şart |
| `HONEYPOT_ENABLED` | Form honeypot sinyali | `true`, gerçek kullanıcı akışını etkilemeyecek şekilde |
| `DECOY_ENVIRONMENT_ENABLED` | İzole decoy ortamı | `false` |

## Sağlayıcı grupları

Tek dosyada iyzico, PayTR, Stripe, PayPal; Aras, Yurtiçi, MNG, PTT, DHL, UPS, FedEx; Resend, Postmark, SendGrid, SMTP, Twilio, FCM; S3/Cloudinary; Klaviyo, HubSpot, PostHog, Sentry; Canva, Creative Claw, Magnific, Everygen, HeyGen, Higgsfield, ElevenLabs; GitHub, Vercel, Neon ve Daybreak için ayrı alanlar bulunur.

Bir değişkenin dolu olması entegrasyonu aktif etmez. Önce adapter, izin/consent yönetimi, webhook doğrulaması, retry/idempotency ve sağlayıcı sandbox testleri tamamlanmalıdır.
