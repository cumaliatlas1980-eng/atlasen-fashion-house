import type { Metadata } from 'next';
import Link from 'next/link';
import { getProducts } from '../lib/catalog';
import { designConcepts } from '../lib/concepts';
import { formatMoneyMinor } from '../lib/format-money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ATLASEN — Form, materyal, karakter',
  description: 'Türkiye’den doğan ATLASEN; çağdaş klasik, lüks sokak giyimi ve mimari tasarım anlayışını gündelik parçalarla buluşturur.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ATLASEN — Form, materyal, karakter',
    description: 'Mimari formdan ilham alan, gündelik hayata uyarlanan çağdaş giyim.',
    url: '/',
  },
};

const principles = [
  { index: '01', title: 'Form', copy: 'Dengeli oranlar, güçlü siluetler ve hareket özgürlüğü. Tasarım yalnızca görünüş değil, kullanım biçimidir.' },
  { index: '02', title: 'Materyal', copy: 'Doku, ağırlık ve katman. Her kumaş seçimi hissiyat, dayanım ve mevsim geçişleriyle birlikte düşünülür.' },
  { index: '03', title: 'Karakter', copy: 'Kısa ömürlü trendlerin ötesinde; tek başına da, bir setin parçası olarak da güçlü duran tasarımlar.' },
];

const directions = [
  {
    number: '01',
    title: 'Women / Sculpted Form',
    copy: 'Çağdaş terzilik, güçlü omuzlar ve yumuşak oranlar.',
    tone: 'sand',
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg',
    alt: 'ATLASEN kadın koleksiyonu için taş ve toprak tonlarında çağdaş terzilik konsepti',
    caption: 'WOMEN / CONTEMPORARY TAILORING',
  },
  {
    number: '02',
    title: 'Unisex / Refined Street',
    copy: 'Rahat silüetler, katmanlar ve mimari dikiş dili.',
    tone: 'sage',
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg',
    alt: 'ATLASEN unisex koleksiyonu için zeytin ve antrasit tonlarında rahat giyim konsepti',
    caption: 'UNISEX / REFINED STREETWEAR',
  },
  {
    number: '03',
    title: 'Signature / Heart',
    copy: 'Özel astar, anatomik detay ve yakından fark edilen işçilik.',
    tone: 'blue',
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg',
    alt: 'ATLASEN Anatomical Heart imza hoodie tasarım konsepti',
    caption: 'ANATOMICAL HEART / DESIGN STUDY',
  },
];

export default async function HomePage() {
  const catalog = await getProducts({ page: 1, pageSize: 4, sort: 'newest' });
  const catalogAvailable = catalog.status === 'ok';
  const featured = catalogAvailable ? catalog.products.slice(0, 4) : [];

  return (
    <main className="site-shell">
      <div className="utility-strip"><span>INDEPENDENT DESIGN · TÜRKİYE</span><span>FORM / MATERIAL / EVERYDAY LIFE</span></div>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="ATLASEN ana sayfa">ATLASEN<span>®</span></Link>
        <nav aria-label="Ana navigasyon" className="primary-nav">
          <Link href="/products?sort=newest">Yeni Gelenler</Link><Link href="/products?category=women">Kadın</Link><Link href="/products?category=unisex">Unisex</Link><Link href="/about">ATLASEN</Link>
        </nav>
        <div className="header-actions"><Link href="/products">Keşfet</Link><Link href="/fit-guide">Kalıp</Link><Link href="/cart" aria-label="Sepet">Sepet</Link><Link href="/account" aria-label="Hesap">Hesap</Link></div>
        <details className="mobile-menu"><summary aria-label="Menüyü aç">Menü <span aria-hidden="true">＋</span></summary><nav aria-label="Mobil navigasyon"><Link href="/products?sort=newest">Yeni Gelenler</Link><Link href="/products?category=women">Kadın</Link><Link href="/products?category=unisex">Unisex</Link><Link href="/products">Tüm Koleksiyon</Link><Link href="/about">ATLASEN hakkında</Link><Link href="/fit-guide">Beden ve kalıp</Link><Link href="/contact">İletişim</Link><Link href="/help">Yardım merkezi</Link><Link href="/account">Hesabım</Link></nav></details>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">COLLECTION 001 / DESIGNED IN TÜRKİYE</p>
          <h1 id="hero-title">Giyilebilir<br /><em>bir</em> duruş.</h1>
          <p className="hero-description">Çağdaş klasik ile lüks sokak giyiminin kesişimi. Mimari çizgiler, dengeli renkler ve her gün yeniden giyilmek için tasarlanan parçalar.</p>
          <div className="hero-actions">
            <Link className="underlined-link" href="/products">Koleksiyonu keşfet <span aria-hidden="true">↗</span></Link>
            <Link className="quiet-link" href="/about">ATLASEN'in hikâyesi</Link>
          </div>
          <div className="hero-color-note"><span>COLOR STUDY / 001</span><div className="hero-swatches" aria-label="Krem, adaçayı yeşili, derin mavi ve toprak tonları"><i className="swatch-cream" /><i className="swatch-sage" /><i className="swatch-blue" /><i className="swatch-clay" /></div></div>
        </div>
        <div className="hero-art hero-art-campaign" aria-label="ATLASEN Collection 001 için kadın ve unisex çağdaş moda kampanya fotoğrafı">
          <img className="hero-campaign-image" src="https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg" alt="ATLASEN Collection 001 kadın ve unisex çağdaş klasik ve rafine sokak giyimi kampanya görünümü" fetchPriority="high" />
          <div className="hero-campaign-shade" />
          <span className="hero-campaign-kicker">ATLASEN / COLLECTION 001</span>
          <span className="hero-campaign-caption">THE ART OF CONTRAST · FORM FOLLOWS ATTITUDE</span>
          <span className="hero-index">01 — 04 / ATLASEN</span>
          <span className="hero-side-note">FORM FOLLOWS ATTITUDE</span>
        </div>
      </section>

      <section className="featured-section" aria-labelledby="featured-title">
        <div className="section-label"><span>SHOP THE COLLECTION</span><span>COLLECTION 001 / AVAILABLE DESIGNS</span></div>
        <div className="featured-heading"><h2 id="featured-title">Koleksiyonu<br /><i>keşfet.</i></h2><Link className="underlined-link" href="/products">Tüm koleksiyonu gör <span aria-hidden="true">↗</span></Link></div>
        {featured.length > 0 ? <div className="featured-grid">
          {featured.map((product, index) => {
            const variant = product.variants.find((item) => item.price !== null);
            const price = variant?.price;
            return <article className="featured-card" key={product.id}>
              <Link href={`/products/${encodeURIComponent(product.slug)}`} className="featured-card-link">
                <div className="featured-art">{product.media[0]?.imageUrl ? <img src={product.media[0].imageUrl} alt={product.media[0].altText ?? product.name} loading="lazy" decoding="async" /> : <div className={`featured-placeholder featured-placeholder-${index % 4}`}><span>ATLASEN / OBJECT STUDY</span><strong>{product.name.slice(0, 1).toUpperCase()}</strong></div>}</div>
                <div className="featured-meta"><h3>{product.name}</h3><span>{price ? formatMoneyMinor(price.amountMinor, price.currency, 'tr-TR') : 'Fiyat bilgisi yok'}</span></div>
                {product.shortDescription ? <p>{product.shortDescription}</p> : null}
              </Link>
            </article>;
          })}
        </div> : (
          <div className="concept-showcase">
            <div className="featured-empty">
              <span className="eyebrow">DESIGN CONCEPTS / NOT FOR SALE</span>
              <h3>{catalogAvailable ? 'İlk koleksiyonun tasarım çalışmaları.' : 'ATLASEN tasarım arşivi.'}</h3>
              <p>{catalogAvailable ? 'İlk koleksiyonun ürün geliştirme çalışmaları.' : 'Canlı ürün kataloğu şu anda yanıt vermiyor. Bu arşiv bağımsız tasarım konseptlerinden oluşur; fiyat, stok veya teslim tarihi iddiası taşımaz.'} Görseller ve ürün açıklamaları konsept aşamasındadır.</p>
            </div>
            <div className="concept-preview-grid">
              {designConcepts.map((item) => (
                <article className="concept-preview-card" key={item.slug}>
                  <Link href={`/concepts/${encodeURIComponent(item.slug)}`}>
                    <div className="concept-preview-media">
                      <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
                      <span>DESIGN STUDY / NOT FOR SALE</span>
                    </div>
                    <div className="concept-preview-copy">
                      <small>{item.category} / {item.code}</small>
                      <div><h3>{item.name}</h3><span aria-hidden="true">↗</span></div>
                      <p>{item.summary}</p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

<section className="direction-section" aria-labelledby="direction-title">
        <div className="section-label"><span>THE WARDROBE SYSTEM</span><span>02 / DESIGN DIRECTIONS</span></div>
        <div className="direction-heading"><h2 id="direction-title">Günlük hayatın<br /><i>farklı katmanları.</i></h2><p>Birbirini tamamlayan formlar, tekli kullanımda da güçlü bir ifade.</p></div>
        <div className="direction-grid">
          {directions.map((item) => <Link className={`direction-card direction-${item.tone} direction-garment-${item.number}`} href="/products" key={item.number}>
            <span className="direction-number">{item.number} / ATLASEN</span><div className="direction-visual direction-visual-photo"><img className="direction-image" src={item.image} alt={item.alt} loading="lazy" decoding="async" />
              <span className="direction-art-caption">{item.caption}</span>
            </div>
            <div className="direction-card-copy"><div><h3>{item.title}</h3><p>{item.copy}</p></div><span aria-hidden="true">↗</span></div>
          </Link>)}
        </div>
      </section>

<section className="collection-intro" aria-label="Koleksiyon yaklaşımı">
        <p className="eyebrow">NOT JUST AN OUTFIT / A COMPLETE POINT OF VIEW</p>
        <h2>Birlikte güçlü.<br /><i>Tek başına da tamam.</i></h2>
        <p>Parçalar bir araya geldiğinde dengeli bir bütün oluşturur; ayrı ayrı kullanıldığında da kendi karakterini korur. Katmanlı, rahat ve dört mevsime uyarlanabilir bir gardırop fikri.</p>
      </section>

      <section className="manifesto" id="point-of-view">
        <div className="section-label"><span>THE ATLASEN POINT OF VIEW</span><span>04 / PHILOSOPHY</span></div>
        <div className="manifesto-grid"><h2>Bugün için tasarla.<br /><i>Zamana bırak.</i></h2><div className="manifesto-copy"><p>Trendlerin hızından bağımsız, biçim ve işlev arasında kendi dengesini arayan parçalar.</p><p>ATLASEN'in yaklaşımı; tasarım, malzeme, üretim ve deneyimi tek bir bütün olarak ele alır. Her ürün, yalnızca nasıl göründüğüyle değil, nasıl üretildiği ve nasıl yaşlandığıyla da anlam kazanır.</p><Link className="text-arrow-link" href="/about">Tasarım yaklaşımımız <span aria-hidden="true">↗</span></Link></div></div>
      </section>

      <section className="principles" aria-label="Tasarım ilkeleri">
        {principles.map((item) => <article className="principle" key={item.index}><span>{item.index}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}
      </section>

      <section className="journal-band" id="journal"><div><p className="eyebrow">OBJECT · MATERIAL · FORM</p><h2>Bir üründen fazlası.<br /><i>Bir bakış açısı.</i></h2></div><div className="journal-copy"><p>ATLASEN; tasarım kararlarını, materyal araştırmasını ve gündelik kullanım kültürünü bir araya getiren bağımsız bir marka yaklaşımıdır.</p><Link href="/about">Markayı tanı <span aria-hidden="true">↗</span></Link></div></section>

      <footer className="site-footer"><Link className="footer-wordmark" href="/">ATLASEN</Link><div><span>Independent by design</span><span>Türkiye · 2026</span></div><nav aria-label="Alt navigasyon"><Link href="/about">Marka</Link><Link href="/contact">İletişim</Link><Link href="/products">Koleksiyon</Link><Link href="/fit-guide">Beden rehberi</Link><Link href="/care">Bakım</Link><Link href="/shipping">Kargo</Link><Link href="/returns">İade</Link><Link href="/help">Yardım</Link><Link href="/privacy">Gizlilik</Link></nav></footer>
    </main>
  );
}
