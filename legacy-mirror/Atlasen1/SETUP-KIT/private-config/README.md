# ATLASEN — Private configuration

Bu klasör ayar dosyasının şablonunu ve kullanım talimatını tutar. GitHub deposu public olsa bile gerçek sırlar repoya eklenmez.

## Tek dosya

1. Bu klasördeki `.env.example` dosyasını aynı klasöre `.env` adıyla kopyala.
2. Gerçek API anahtarlarını yalnızca kendi cihazındaki `SETUP-KIT/private-config/.env` dosyasına ekle.
3. Dosya izinlerini mümkünse yalnızca kendi kullanıcı hesabına ver (Linux/macOS: `chmod 600 SETUP-KIT/private-config/.env`).
4. Proje kökünden `pnpm env:check` çalıştır. Komut anahtar değerlerini yazdırmaz; yalnızca eksik/hatalı değişken adlarını raporlar.
5. Uygulamaları `pnpm dev` ile başlat. Storefront, admin, API ve worker yerel geliştirmede bu dosyayı okuyacak şekilde yapılandırılmıştır.

## Kritik güvenlik kuralı

- Bu dosyayı GitHub'a, Canva'ya, issue/PR açıklamalarına, ekran görüntüsüne veya sohbet mesajlarına yapıştırma.
- `.env` dosyası Git tarafından ignore edilir. Ignore durumunu `git check-ignore -v SETUP-KIT/private-config/.env` ile doğrulayabilirsin.
- Bir token yanlışlıkla Git'e girdiyse yalnızca commit'i silmek yetmez; ilgili sağlayıcıdan token'ı hemen revoke/rotate et.
- Üretim anahtarları bu dosyadan otomatik olarak Vercel'e yüklenmez. Vercel > Project > Settings > Environment Variables bölümüne aynı değişken adlarıyla Production ve Preview değerlerini ayrı ayrı ekle. Üretim ve test anahtarlarını ayır.
- `NEXT_PUBLIC_*` ile başlayan değerler tarayıcı paketine çıkabilir. Buraya yalnızca gerçekten public kabul edilen değerleri yaz. Private API keys, signing secrets, tokens, passwords ve database URL'lerini hiçbir zaman `NEXT_PUBLIC_*` yapma.
- Tokenları en az yetki, mümkünse ayrı staging/production kapsamı ve düzenli rotasyonla kullan.

## Sağlayıcı grupları

- Core: domain, CORS, app mode.
- Neon/PostgreSQL and Redis: database/cache/worker.
- Payments: iyzico, PayTR, Stripe, PayPal.
- Shipping: Aras, Yurtiçi, MNG, PTT, DHL, UPS, FedEx.
- Messaging: Resend, Postmark, SendGrid, SMTP, Twilio, Firebase Cloud Messaging.
- Media: S3-compatible storage or Cloudinary.
- Marketing/CRM/analytics: Klaviyo, HubSpot, PostHog, Sentry.
- Creative: Canva, Creative Claw, Magnific, Everygen, HeyGen, Higgsfield, ElevenLabs.
- Engineering/security: GitHub, Vercel, Neon management API, Daybreak.
- AI model providers: OpenAI, Anthropic, Google.

Bu liste anahtar alanlarının isimlerini standartlaştırır. Bir alanın doldurulması sağlayıcının API entegrasyonunun kodlandığı, hesabın yetkilendirildiği veya üretimde çalıştığı anlamına gelmez. Sağlayıcının resmi API erişimi olmayan ya da ChatGPT eklentisi olarak çalışan servisleri, public website backend'ine doğrudan API anahtarıyla bağlanamaz; ayrıca desteklenen API adapter'ı gerekir.

## İlk kurulumda gerekli olanlar

Yerel katalog/API geliştirmesi için önce `DATABASE_URL` ve gerektiğinde `SESSION_SECRET` oluştur. Ödeme, SMS, kargo, pazarlama ve AI servislerini şimdilik disabled bırak. Canlı satışa geçişte ayrı bir deployment checklist'i, webhook imza doğrulaması, idempotency, iade/chargeback denemesi, KVKK/GDPR/iletişim izni ve operasyon onayı gerekir.
