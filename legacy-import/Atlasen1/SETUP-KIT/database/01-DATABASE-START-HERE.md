# ATLASEN veritabanı — doğru başlangıç yolu

Bu rehber, `DATABASE_URL` değerini aldıktan sonra hangi dosyayı nerede çalıştıracağını söyler. Önce ortamı seç; aynı SQL/komutu her veritabanına uygulama.

## 1. Karar ağacı

| Veritabanı | Kullanılacak yol | Çalıştırılmayacak işlem |
|---|---|---|
| Yeni, boş, yalnızca local PostgreSQL | `bash SETUP-KIT/database/02-create-fresh-database-baseline.sh` | Dolu DB migration'ını uygulama |
| Mevcut Phase 03 geliştirme DB'si | `04-existing-phase-03-database.md` | Fresh-baseline script'ini çalıştırma |
| Supabase / Neon / başka managed PostgreSQL | `03-supabase-connection.md` ve DBA incelemesi | Loopback kontrolünü atlatma veya `db push` ile production şemasını ezme |
| Production | `operations/PRODUCTION-READINESS.md` + yedek + onaylı migration deploy | Fresh-baseline, `migrate reset`, `db push --accept-data-loss` |

## 2. SQL Editor'de ilk çalıştıracağın güvenli kod

Aşağıdaki dosya salt-okunurdur; tabloları değiştirmez:

`00-postgres-preflight.sql`

Supabase Dashboard → SQL Editor veya sağlayıcının PostgreSQL sorgu ekranına dosya içeriğini yapıştırıp çalıştırabilirsin. Çıktıda veritabanı adı, bağlandığın rol, PostgreSQL sürümü, beklenen tablolar ve schema izinleri görünür.

**Bu bir veritabanı kurulum script'i değildir.** Yalnızca yanlış veritabanında işlem yapmayı önlemek için ön kontroldür.

## 3. Yeni local veritabanını tek akışla başlat

Proje kökünde:

```bash
bash SETUP-KIT/scripts/01-local-bootstrap.sh
bash SETUP-KIT/database/02-create-fresh-database-baseline.sh
pnpm dev
```

İlk komut `.env` dosyasını yalnızca yoksa üretir, bağımlılıkları kurar ve yerel PostgreSQL/Redis servislerini başlatır. İkinci komut yalnızca loopback adresindeki boş `public` şemasını kabul eder; mevcut migration parçalarını arşivleyip `schema.prisma` üzerinden `0_init` üretir, incelenmiş CHECK/trigger/view SQL'lerini ekler ve migration/client kontrollerini çalıştırır.

Windows'ta ilk komut için:

```powershell
./SETUP-KIT/scripts/01-local-bootstrap.ps1
```

Ardından Git Bash veya WSL açıp baseline komutunu çalıştır.

## 4. Supabase/managed database için

Bu proje tam DDL'yi elle yazılmış tek bir SQL dump'ına sabitlemez. Tam tablo/ilişki şeması `packages/database/prisma/schema.prisma` içinde tek kaynak olarak tutulur. Prisma 7 CLI, canonical `0_init` SQL'ini bu şemadan üretir; desteklenmeyen PostgreSQL CHECK, trigger ve view kuralları ayrıca kontrollü SQL dosyalarından eklenir. Böylece Prisma modeliyle kopyalanmış SQL'in zamanla birbirinden ayrılması engellenir.

Managed DB için bağlantı ve migration yaklaşımını `03-supabase-connection.md` ile `04-existing-phase-03-database.md` üzerinden ilerlet. Uygulamadan önce snapshot/backup al, migration diff'ini DBA'ya incelet ve önce development ortamında uygula.

## 5. Son doğrulama sırası

```bash
pnpm db:validate
pnpm db:generate
pnpm db:status
pnpm verify:syntax
```

Bu komutların tamamı başarılı olmadan frontend'i gerçek veritabanına bağlama. SQL migration'ları uygulandıktan sonra ayrıca gerçek PostgreSQL entegrasyon testleri, concurrency testleri ve backup/restore provası yapılmalıdır.
