/* eslint-disable @next/next/no-img-element -- CDN host is runtime-configured and images are served unoptimized. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { getProducts } from '../../lib/catalog';
import { designConcepts } from '../../lib/concepts';
import { formatMoneyMinor } from '../../lib/format-money';

export const metadata: Metadata = { title: 'Koleksiyon', description: 'ATLASEN çağdaş klasik ve lüks sokak giyimi koleksiyonu.', alternates: { canonical: '/products' } };
export const dynamic = 'force-dynamic';

type ProductsSearchParams = {
  q?: string | string[];
  category?: string | string[];
  size?: string | string[];
  color?: string | string[];
  material?: string | string[];
  minPrice?: string | string[];
  maxPrice?: string | string[];
  page?: string | string[];
  sort?: string | string[];
};
type CatalogFilters = {
  q: string;
  category: string;
  size: string;
  color: string;
  material: string;
  minPrice: string;
  maxPrice: string;
  sort: 'newest' | 'name-asc' | 'name-desc';
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function safeText(value: string | undefined, maxLength: number): string {
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return '';
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

function safePrice(value: string | undefined): string {
  const normalized = value?.trim() ?? '';
  return /^(0|[1-9]\d{0,8})(?:\.[0-9]{1,2})?$/.test(normalized) ? normalized : '';
}

function safePage(value: string | undefined): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 10_000 ? parsed : 1;
}

function pageHref(page: number, filters: CatalogFilters): string {
  const params = new URLSearchParams({ page: String(page), sort: filters.sort });
  for (const key of ['q', 'category', 'size', 'color', 'material', 'minPrice', 'maxPrice'] as const) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return `/products?${params.toString()}`;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<ProductsSearchParams> }) {
  const params = await searchParams;
  const rawSort = first(params.sort);
  const sort: CatalogFilters['sort'] = rawSort === 'name-asc' || rawSort === 'name-desc' ? rawSort : 'newest';
  const filters: CatalogFilters = {
    q: safeText(first(params.q), 100),
    category: safeText(first(params.category), 180).toLowerCase(),
    size: safeText(first(params.size), 32),
    color: safeText(first(params.color), 32),
    material: safeText(first(params.material), 80),
    minPrice: safePrice(first(params.minPrice)),
    maxPrice: safePrice(first(params.maxPrice)),
    sort,
  };
  const page = safePage(first(params.page));
  const result = await getProducts({ ...filters, page, pageSize: 24 });
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => key !== 'sort' && value !== '');
  const conceptFiltersCompatible = !filters.size && !filters.color && !filters.material && !filters.minPrice && !filters.maxPrice;
  const conceptResults = conceptFiltersCompatible ? designConcepts.filter((item) => {
    const category = item.category.toLowerCase();
    const categoryMatches = !filters.category
      || (filters.category === 'women' && category === 'womenswear')
      || (filters.category === 'unisex' && category === 'unisex')
      || (filters.category === 'men' && category === 'menswear');
    const query = filters.q.toLocaleLowerCase('tr-TR');
    const queryMatches = !query || `${item.name} ${item.summary} ${item.story} ${item.code}`.toLocaleLowerCase('tr-TR').includes(query);
    return categoryMatches && queryMatches;
  }) : [];
  const showConceptArchive = conceptResults.length > 0 && (
    result.status === 'unavailable' || (result.status === 'ok' && result.products.length === 0)
  );

  return (
    <main className="catalog-shell">
      <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><nav className="service-header-nav" aria-label="Mağaza navigasyonu"><Link className="catalog-back" href="/about">Marka</Link><Link className="catalog-back" href="/cart">Sepet</Link><Link className="catalog-back" href="/account">Hesap</Link><Link className="catalog-back" href="/">Ana sayfa</Link></nav></header>
      <section className="catalog-intro"><p className="eyebrow">THE COLLECTION / 001</p><h1>Koleksiyonu<br /><i>keşfet.</i></h1><p>Yalnızca yayına alınmış, fiyatı ve ürün bilgileri doğrulanmış parçalar burada listelenir.</p></section>
      {result.status === 'unavailable' ? (
        <>
          <section className="catalog-state" role="status"><span className="state-index">SERVICE STATUS / 01</span><h2>Katalog servisine ulaşılamıyor.</h2><p>{result.message} Aşağıdaki arşiv, satıştaki ürünleri değil, ATLASEN tasarım geliştirme konseptlerini gösterir.</p></section>
          {showConceptArchive ? <section className="catalog-concept-archive" aria-labelledby="concept-archive-title">
            <div className="catalog-concept-heading"><div><span>DESIGN ARCHIVE / NOT FOR SALE</span><h2 id="concept-archive-title">Tasarım <em>konseptleri.</em></h2></div><p>Numune, malzeme, ölçü ve fiyat doğrulaması tamamlanmamış tasarım çalışmalarıdır. Sipariş veya stok anlamına gelmez.</p></div>
            <div className="concept-preview-grid">
              {conceptResults.map((item) => <article className="concept-preview-card" key={item.slug}>
                <Link href={`/concepts/${encodeURIComponent(item.slug)}`}>
                  <div className="concept-preview-media"><img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" /><span>DESIGN STUDY / NOT FOR SALE</span></div>
                  <div className="concept-preview-copy"><small>{item.category} / {item.code}</small><div><h3>{item.name}</h3><span aria-hidden="true">↗</span></div><p>{item.summary}</p></div>
                </Link>
              </article>)}
            </div>
          </section> : null}
        </>
      ) : (
        <>
          <form className="catalog-toolbar" method="get" action="/products">
            <label>Parça ara<input type="search" name="q" maxLength={100} defaultValue={filters.q} placeholder="Ürün adı" /></label>
            <label>Beden<input type="text" name="size" maxLength={32} defaultValue={filters.size} placeholder="Örn. M / 42" /></label>
            <label>Renk<input type="text" name="color" maxLength={32} defaultValue={filters.color} placeholder="Örn. Krem" /></label>
            <label>Materyal<input type="text" name="material" maxLength={80} defaultValue={filters.material} placeholder="Örn. Pamuk" /></label>
            <label>Minimum fiyat (₺)<input type="text" inputMode="decimal" name="minPrice" maxLength={12} defaultValue={filters.minPrice} placeholder="0.00" /></label>
            <label>Maksimum fiyat (₺)<input type="text" inputMode="decimal" name="maxPrice" maxLength={12} defaultValue={filters.maxPrice} placeholder="9999.00" /></label>
            <label>Sırala<select name="sort" defaultValue={sort}><option value="newest">En yeni</option><option value="name-asc">İsim: A–Z</option><option value="name-desc">İsim: Z–A</option></select></label>
            <button type="submit">Uygula</button>
            {hasActiveFilters && <Link className="catalog-clear-filters" href="/products">Filtreleri temizle</Link>}
          </form>
          {result.products.length === 0 ? (
            <>
              <section className="catalog-state" role="status"><span className="state-index">CATALOG STATUS / 02</span><h2>{hasActiveFilters ? 'Aramana uygun yayınlanmış ürün bulunamadı.' : 'Satışa açık ürün bulunmuyor.'}</h2><p>{hasActiveFilters ? 'Arama veya filtreleri değiştirerek yeniden deneyebilirsin.' : 'Yayınlanmış, fiyatı ve stoğu doğrulanmış ürün bulunmuyor. Aşağıdaki tasarım arşivi satış listesi değildir.'}</p></section>
              {showConceptArchive ? <section className="catalog-concept-archive" aria-labelledby="concept-archive-title">
                <div className="catalog-concept-heading"><div><span>DESIGN ARCHIVE / NOT FOR SALE</span><h2 id="concept-archive-title">Tasarım <em>konseptleri.</em></h2></div><p>Numune, malzeme, ölçü ve fiyat doğrulaması tamamlanmamış tasarım çalışmalarıdır. Sipariş veya stok anlamına gelmez.</p></div>
                <div className="concept-preview-grid">
                  {conceptResults.map((item) => <article className="concept-preview-card" key={item.slug}>
                    <Link href={`/concepts/${encodeURIComponent(item.slug)}`}>
                      <div className="concept-preview-media"><img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" /><span>DESIGN STUDY / NOT FOR SALE</span></div>
                      <div className="concept-preview-copy"><small>{item.category} / {item.code}</small><div><h3>{item.name}</h3><span aria-hidden="true">↗</span></div><p>{item.summary}</p></div>
                    </Link>
                  </article>)}
                </div>
              </section> : null}
            </>
          ) : (
            <>
              <div className="catalog-result-meta"><span>{result.pagination.total} ürün</span><span>Sayfa {result.pagination.page} / {Math.max(result.pagination.totalPages, 1)}</span></div>
              <section className="catalog-grid" aria-label="Ürünler">
                {result.products.map((product) => {
                  const pricedVariant = product.variants.find((variant) => variant.price !== null);
                  const price = pricedVariant?.price;
                  return <article className="catalog-card" key={product.id}>
                    <Link href={`/products/${encodeURIComponent(product.slug)}`} className="catalog-card-link">
                      <div className="catalog-card-art">{product.media[0]?.imageUrl ? <img src={product.media[0].imageUrl} alt={product.media[0].altText ?? product.name} loading="lazy" decoding="async" /> : <><span>ATLASEN / OBJECT STUDY</span><strong>{product.name.slice(0, 1).toUpperCase()}</strong></>}</div>
                      <div className="catalog-card-meta"><h2>{product.name}</h2><span>{price ? formatMoneyMinor(price.amountMinor, price.currency, 'tr-TR') : 'Fiyat bilgisi yok'}</span></div>
                      {product.shortDescription && <p>{product.shortDescription}</p>}
                    </Link>
                  </article>;
                })}
              </section>
              <nav className="catalog-pagination" aria-label="Katalog sayfaları">
                {result.pagination.hasPreviousPage ? <Link href={pageHref(page - 1, filters)}>← Önceki</Link> : <span aria-disabled="true">← Önceki</span>}
                {result.pagination.hasNextPage ? <Link href={pageHref(page + 1, filters)}>Sonraki →</Link> : <span aria-disabled="true">Sonraki →</span>}
              </nav>
            </>
          )}
        </>
      )}
    </main>
  );
}
