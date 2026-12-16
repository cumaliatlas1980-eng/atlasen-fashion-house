import Link from "next/link";
import { products as fallbackProducts } from "../lib/products";
import { getLiveCatalog } from "../lib/catalog";

export const metadata = {
  title: "Collection 001 — The Art of Contrast | ATLASEN",
  description: "ATLASEN ilk koleksiyonundaki kadın ve unisex tasarım konseptleri."
};

export default async function CollectionPage() {
  let products = fallbackProducts;
  try {
    const liveProducts = await getLiveCatalog({ limit: 60 });
    if (liveProducts.length > 0) products = liveProducts;
  } catch {
    // Keep the static Collection 001 snapshot available if the read-only catalogue is offline.
  }
  return (
    <main className="editorial-page">
      <header className="site-header"><Link className="brand" href="/">ATLASEN<span>®</span></Link><nav className="main-nav"><Link href="/#shop">MAĞAZA</Link><Link href="/journal">JOURNAL</Link><Link href="/size-guide">BEDEN REHBERİ</Link></nav><Link className="header-link" href="/#early-access">PRIVATE ACCESS ↗</Link></header>
      <section className="editorial-heading"><p className="eyebrow">ATLASEN / FIRST CHAPTER</p><h1>THE ART OF<br /><em>CONTRAST.</em></h1><p>Collection 001, yalın bir dış görünüş ile yakından fark edilen detayların karşılaşması üzerine kuruluyor. Kadın ve unisex tasarımlar aynı konstrüksiyon ve görsel disiplin içinde ele alınıyor.</p><span>DESIGN DEVELOPMENT / 2026</span></section>
      <section className="collection-page-grid">
        {products.map((product, index) => <Link className="collection-page-card" key={product.slug} href={"/products/" + product.slug}>
          <div className="collection-page-image" style={{ backgroundImage: "url(" + product.image + ")" }}><span>0{index + 1}</span><b>CONCEPT</b></div>
          <div className="collection-page-meta"><div><small>{product.code} / {product.category}</small><h2>{product.name}</h2><p>{product.summary}</p></div><span>↗</span></div>
        </Link>)}
      </section>
      <section className="collection-statement"><p className="eyebrow">THE PRINCIPLE</p><h2>Quiet from a distance.<br /><em>Unmistakable up close.</em></h2><p>Bu koleksiyon tasarım ve numune geliştirme aşamasındadır. Üretim, fiyat, beden ve stok bilgileri doğrulandığında güncellenecek.</p><Link className="solid-button" href="/#early-access">İLK DUYURULARI AL ↗</Link></section>
      <footer className="site-footer"><div className="footer-top"><Link className="brand footer-brand" href="/">ATLASEN<span>®</span></Link><div className="footer-column"><b>KEŞFET</b><Link href="/#shop">Mağaza</Link><Link href="/journal">Journal</Link></div><div className="footer-column"><b>THE HOUSE</b><Link href="/#the-house">Marka yaklaşımı</Link><Link href="/privacy">Gizlilik</Link></div></div><div className="footer-bottom"><span>© 2026 ATLASEN</span><span>FORM FOLLOWS ATTITUDE.</span></div></footer>
    </main>
  );
}
