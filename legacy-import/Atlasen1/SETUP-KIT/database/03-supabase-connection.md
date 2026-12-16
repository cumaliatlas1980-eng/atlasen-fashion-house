# Supabase / yönetilen PostgreSQL bağlantısı

1. Sağlayıcı panelinde ayrı bir **development** veritabanı/projesi aç.
2. Connection string'i pooled bağlantı için uygulama runtime'ına, direct connection'ı migration komutlarına ayır. Sağlayıcının Prisma/PostgreSQL yönergelerini kontrol et.
3. Connection string'i `DATABASE_URL` olarak secret manager'a yaz; repoya veya issue/sohbet ekran görüntüsüne koyma.
4. `DATABASE_URL` içindeki `?schema=public` ve SSL parametrelerini sağlayıcının verdiği formatla doğrula.
5. Önce boş development veritabanında Prisma schema validation, baseline diff, migration deploy ve smoke test yap.
6. Production migration için `migrate dev` değil, review edilmiş migration dosyalarıyla `migrate deploy` kullan.

## SQL Editor'e yapıştırılacak güvenli ön kontrol

```sql
-- Supabase SQL Editor'de mevcut şemayı keşfetmek için salt-okunur kontrol.
select current_database() as database_name,
       current_user as connected_role,
       current_schema() as active_schema,
       version() as postgres_version;

select table_schema, table_name
from information_schema.tables
where table_schema not in ('pg_catalog', 'information_schema')
order by table_schema, table_name;
```

Bu sorgu veritabanını sıfırlamaz veya tablo oluşturmaz. Boş veritabanını hazırlamak için Prisma canonical baseline scriptini kullan; mevcut DB'de körlemesine SQL çalıştırma.
