# Mevcut Phase 03 veritabanına iade alanlarını ekleme

Bu yol yalnızca daha önce Phase 03 şeması oluşturulmuş geliştirme veritabanı içindir. Önce yedek al ve migration dosyasını incele.

## Ön koşul ve önemli ayrım

Önce `20261212090000_shipment_item_delivery` migration dosyasını, ardından `20261212100000_return_and_fit_experience` migration dosyasını inceleyip sırayla uygula. Bu migrationlar mevcut Phase 03 veritabanının tabloları ve önceki çekirdek migration adımları uygulanmışsa kullanılabilir. Eğer eski veritabanında `_prisma_migrations` geçmişi yoksa doğrudan `migrate deploy` çalıştırma: önce DBA ile şema eşleşmesini doğrula ve Prisma 7 baselining prosedürünü uygula. `SETUP-KIT/database/02-create-fresh-database-baseline.sh` yalnızca boş, yerel PostgreSQL içindir; dolu veya yönetilen veritabanına çalıştırılmaz.

## SQL Editor yöntemi

1. Önce `packages/database/prisma/migrations/20261212090000_shipment_item_delivery/migration.sql`, ardından `packages/database/prisma/migrations/20261212100000_return_and_fit_experience/migration.sql` dosyasını aç.
2. Önce doğru database ve schema üzerinde olduğundan emin ol.
3. Sorguyu staging/development ortamında çalıştır.
4. `pnpm db:validate`, Prisma Client generation ve API return testlerini çalıştır.
5. Production için bu SQL'i panelden doğrudan yapıştırmak yerine, aynı değişikliği review edilmiş Prisma migration geçmişine alıp `pnpm db:deploy` ile kontrollü uygula.

Bu migration, iade talebi idempotency, çözüm tercihi, ürün bazlı neden/durum/açıklama alanları, müşteri tarafından görülen iade olay geçmişi, doğrulanmış ürün fit verisi ve PII içermeyen SKU bazlı iade talep görünümlerini ekler. Sabit yasal süre veya otomatik ret kuralı eklemez.

## Neden tam şema tek SQL dosyası değil?

ATLASEN veritabanı ürün, varyant, fiyat, pazar, stok ledger'ı, sepet, sipariş, ödeme, shipment, müşteri, oturum, iade, destek, consent ve audit ilişkilerinden oluşur. Tam başlangıç DDL'sini elle kopyalanmış SQL olarak tutmak Prisma şemasıyla drift riski yaratır. `02-create-fresh-database-baseline.sh` bunun yerine sürüm kontrolündeki canonical `schema.prisma` dosyasından SQL üretir ve boş veritabanı kontrolünden sonra uygular.
