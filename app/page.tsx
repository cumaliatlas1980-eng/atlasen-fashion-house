"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { products as fallbackProducts, type AtlasenProduct } from "./lib/products";
import NewsletterSignup from "./components/NewsletterSignup";

type Filter = "ALL" | "WOMENSWEAR" | "UNISEX";
const filters: { label: string; value: Filter }[] = [
  { label: "TÜM TASARIMLAR", value: "ALL" },
  { label: "KADIN", value: "WOMENSWEAR" },
  { label: "UNISEX", value: "UNISEX" }
];

export default function HomePage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [catalogProducts, setCatalogProducts] = useState<AtlasenProduct[]>(fallbackProducts);
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOpen, setSavedOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickView, setQuickView] = useState<AtlasenProduct | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("atlasen-saved-v1");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setSaved(parsed.filter((value): value is string => typeof value === "string"));
      }
    } catch {
      window.localStorage.removeItem("atlasen-saved-v1");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ items?: AtlasenProduct[] }>;
      })
      .then((payload) => {
        if (payload && Array.isArray(payload.items) && payload.items.length > 0) setCatalogProducts(payload.items);
      })
      .catch(() => {
        // Keep the local catalogue snapshot if PostgreSQL is temporarily unavailable.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("atlasen-saved-v1", JSON.stringify(saved));
  }, [saved, ready]);

  useEffect(() => {
    if (!quickView && !savedOpen && !bagOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setQuickView(null);
        setSavedOpen(false);
        setBagOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickView, savedOpen, bagOpen]);

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    return catalogProducts.filter((product) => {
      const categoryMatch = filter === "ALL" || product.category === filter;
      const haystack = [product.name, product.code, product.category, product.summary, product.story, product.fitTarget]
        .join(" ").toLocaleLowerCase("tr-TR");
      return categoryMatch && (!needle || haystack.includes(needle));
    });
  }, [filter, query, catalogProducts]);

  const savedProducts = catalogProducts.filter((product) => saved.includes(product.slug));

  function toggleSaved(slug: string) {
    setSaved((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <main className="store-page">
      <div className="store-topline">
        <span>ATLASEN / INDEPENDENT FASHION HOUSE</span>
        <span>ISTANBUL · DESIGNED WITH INTENTION</span>
        <span>COLLECTION 001 — PRODUCT DEVELOPMENT</span>
      </div>

      <header className="store-header">
        <button className="store-menu-button" type="button" aria-label="Menüyü aç" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link className="store-brand" href="/" aria-label="ATLASEN ana sayfa">
          ATLASEN<span>®</span><small>FASHION HOUSE</small>
        </Link>
        <nav className={mobileMenuOpen ? "store-nav store-nav-open" : "store-nav"} aria-label="Ana navigasyon">
          <Link href="#shop" onClick={closeMobileMenu}>MAĞAZA</Link>
          <Link href="#collection" onClick={closeMobileMenu}>COLLECTION 001</Link>
          <Link href="#the-house" onClick={closeMobileMenu}>MARKA</Link>
          <Link href="/journal" onClick={closeMobileMenu}>JOURNAL</Link>
          <Link href="/size-guide" onClick={closeMobileMenu}>BEDEN REHBERİ</Link>
          <Link href="/designers" onClick={closeMobileMenu}>DESIGNER STUDIO</Link>
        </nav>
        <div className="store-header-actions">
          <label className="store-search">
            <Search size={16} />
            <input aria-label="Ürünlerde ara" value={query} onChange={(event) => {
              setQuery(event.target.value);
              document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }} placeholder="Ürün veya tasarım ara" />
            {query && <button type="button" aria-label="Aramayı temizle" onClick={() => setQuery("")}><X size={13} /></button>}
          </label>
          <button className="store-action" type="button" aria-label="Favorilerim" onClick={() => setSavedOpen(true)}><Heart size={19} /><span>{saved.length}</span></button>
          <button className="store-action" type="button" aria-label="Alışveriş çantası" onClick={() => setBagOpen(true)}><ShoppingBag size={19} /><span>0</span></button>
        </div>
      </header>

      <section className="store-hero" id="collection">
        <div className="store-hero-image" />
        <div className="store-hero-overlay" />
        <div className="store-hero-content">
          <p className="store-eyebrow">ATLASEN / THE ART OF CONTRAST / 001</p>
          <h1>FORM FOLLOWS<br /><em>ATTITUDE.</em></h1>
          <p className="store-hero-subtitle">Uzakta sade. Yakından unutulmaz.</p>
          <p className="store-hero-description">Mimari çizgiler, zamansız formlar ve karakterini detaylarda gösteren kadın ve unisex tasarımlar.</p>
          <Link className="store-primary-link" href="#shop">KOLEKSİYONU KEŞFET <ArrowDownRight size={16} /></Link>
        </div>
        <div className="store-hero-side">
          <span>01 / 04</span>
          <p>QUIET<br />FROM A DISTANCE.<br /><em>UNMISTAKABLE</em><br />UP CLOSE.</p>
          <span>ISTANBUL / EVERYWHERE</span>
        </div>
        <div className="store-hero-bottom">
          <span>COLLECTION 001 — DESIGN STUDY</span>
          <span>GÖRSELLER TASARIM KONSEPTİDİR · ÜRETİM NUMUNESİ DEĞİLDİR</span>
        </div>
      </section>

      <section className="store-benefits" aria-label="ATLASEN tasarım yaklaşımı">
        <div><span>01</span><b>ANATOMICAL FORM</b><small>Hareketi dikkate alan çizgiler</small></div>
        <div><span>02</span><b>CONSIDERED DETAILS</b><small>Astar, dikiş ve bitişe odak</small></div>
        <div><span>03</span><b>HONEST DEVELOPMENT</b><small>Doğrulanmış ürün bilgisi</small></div>
        <div><span>04</span><b>WOMEN / UNISEX</b><small>Tek bir tasarım dili</small></div>
      </section>

      <section className="store-category-section">
        <div className="store-section-heading">
          <div><p className="store-eyebrow">EXPLORE THE HOUSE</p><h2>Bir dünya.<br /><em>Farklı formlar.</em></h2></div>
          <p>Collection 001 tasarımlarını kategori ve kullanım yaklaşımına göre keşfet.</p>
        </div>
        <div className="store-category-grid">
          <button type="button" className="store-category-card" onClick={() => { setFilter("WOMENSWEAR"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span className="store-category-image store-cat-women" />
            <span className="store-category-meta"><b>WOMENSWEAR</b><small>KADIN TASARIMLARI <ArrowUpRight size={14} /></small></span>
          </button>
          <button type="button" className="store-category-card" onClick={() => { setFilter("UNISEX"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span className="store-category-image store-cat-hoodie" />
            <span className="store-category-meta"><b>UNISEX FORMS</b><small>UNISEX TASARIMLAR <ArrowUpRight size={14} /></small></span>
          </button>
          <button type="button" className="store-category-card" onClick={() => { setFilter("ALL"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span className="store-category-image store-cat-tee" />
            <span className="store-category-meta"><b>GRAPHIC LANGUAGE</b><small>COLLECTION 001 <ArrowUpRight size={14} /></small></span>
          </button>
        </div>
      </section>

      <section className="store-shop-section" id="shop">
        <div className="store-shop-heading">
          <div><p className="store-eyebrow">THE FIRST EDITION / 001</p><h2>Collection <em>001.</em></h2><p>Satışa çıkmadan önce geliştirilen dört özgün tasarım dosyası.</p></div>
          <span className="store-piece-count">04 DESIGNS / IN DEVELOPMENT</span>
        </div>

        <div className="store-shop-toolbar">
          <div className="store-filter-list" role="group" aria-label="Tasarım kategorileri">
            {filters.map((item) => <button key={item.value} type="button" className={filter === item.value ? "store-filter is-active" : "store-filter"} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>{item.label}</button>)}
          </div>
          <label className="store-grid-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bu koleksiyonda ara..." />{query && <button type="button" aria-label="Aramayı temizle" onClick={() => setQuery("")}><X size={13} /></button>}</label>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="store-product-grid">
            {visibleProducts.map((product, index) => {
              const isSaved = saved.includes(product.slug);
              return (
                <article className="store-product-card" key={product.slug}>
                  <div className="store-product-image-wrap">
                    <button type="button" className="store-product-image" style={{ backgroundImage: "url(" + product.image + ")" }} aria-label={product.name + " tasarımını incele"} onClick={() => setQuickView(product)} />
                    <span className="store-product-index">0{index + 1} / 04</span>
                    <span className="store-product-status">DEVELOPMENT</span>
                    <button type="button" className={isSaved ? "store-save-button is-saved" : "store-save-button"} aria-label={isSaved ? "Favorilerden çıkar" : "Favorilere ekle"} aria-pressed={isSaved} onClick={() => toggleSaved(product.slug)}>
                      <Heart size={17} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                    <button type="button" className="store-quick-view" onClick={() => setQuickView(product)}>HIZLI İNCELE <ArrowUpRight size={14} /></button>
                  </div>
                  <div className="store-product-meta">
                    <div>
                      <span>{product.code} / {product.category === "WOMENSWEAR" ? "WOMENSWEAR" : "UNISEX"}</span>
                      <h3><button type="button" onClick={() => setQuickView(product)}>{product.name}</button></h3>
                      <p>{product.summary}</p>
                    </div>
                    <button type="button" className={isSaved ? "store-save-inline is-saved" : "store-save-inline"} onClick={() => toggleSaved(product.slug)} aria-label={isSaved ? "Favorilerden çıkar" : "Favorilere ekle"}>
                      <Heart size={17} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="store-product-footer">
                    <span>FİZİKSEL NUMUNE BEKLENİYOR</span>
                    <Link href={"/products/" + product.slug}>TASARIM DOSYASI <ArrowUpRight size={13} /></Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="store-empty-search"><Search size={24} /><b>Bu aramayla eşleşen tasarım bulunamadı.</b><button type="button" onClick={() => { setQuery(""); setFilter("ALL"); }}>FİLTRELERİ TEMİZLE</button></div>
        )}

        <p className="store-development-note">Collection 001 henüz ürün geliştirme ve numune aşamasındadır. Ürün fiyatı, beden varyantı, kumaş kompozisyonu, stok ve teslimat bilgileri doğrulanmadan siparişe açılmayacaktır.</p>
      </section>

      <section className="store-craft-section" id="the-house">
        <div className="store-craft-image" />
        <div className="store-craft-copy">
          <p className="store-eyebrow">CONSTRUCTION / MATERIAL / FORM</p>
          <h2>Karakter,<br /><em>detayda yaşar.</em></h2>
          <p>Bir parçayı özel yapan yalnızca dış görünüşü değil; kalıbı, dikiş çizgisi, iç yüzeyi, donanımı ve gerçek kullanımda hissettirdiği konfordur.</p>
          <div className="store-craft-points"><span>ANATOMICAL PANEL LINES</span><span>CONSIDERED INNER FINISHES</span><span>MATTE METAL HARDWARE</span><span>FIT / WASH / DURABILITY TESTS</span></div>
          <Link className="store-text-link" href="/products/anatomical-heart-zip-hoodie">HOODIE GELİŞTİRME DOSYASINI AÇ <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="store-manifesto">
        <div><p className="store-eyebrow">THE ATLASEN CODE</p><h2>Less noise.<br /><em>More meaning.</em></h2></div>
        <div className="store-principles">
          <article><span>01</span><div><b>RESTRAINT</b><p>Gereksiz detay değil, doğru yerde doğru detay.</p></div></article>
          <article><span>02</span><div><b>TENSION</b><p>Klasik ve street kültürü arasında dengeli kontrast.</p></div></article>
          <article><span>03</span><div><b>ANATOMY</b><p>İnsan hareketini ve giyilebilirliği dikkate alan tasarım.</p></div></article>
          <article><span>04</span><div><b>HONESTY</b><p>Ürün, malzeme ve üretim durumu hakkında açık bilgi.</p></div></article>
        </div>
      </section>

      <section className="store-journal-strip" id="journal">
        <div><p className="store-eyebrow">NOTES FROM THE HOUSE</p><h2>Bir fikrin<br /><em>form kazanması.</em></h2></div>
        <div><p>Tasarım yaklaşımı, malzeme araştırması ve numune geliştirme sürecini Journal üzerinden takip et.</p><Link className="store-text-link" href="/journal">JOURNAL’I KEŞFET <ArrowUpRight size={15} /></Link></div>
      </section>

      <section className="store-newsletter-section" id="early-access">
        <div><p className="store-eyebrow">THE ATLASEN LETTER / PRIVATE ACCESS</p><h2>İlk sen<br /><em>haberdar ol.</em></h2><p>Collection 001 ön lansman duyuruları, numune güncellemeleri ve yeni koleksiyon haberleri.</p></div>
        <NewsletterSignup />
      </section>

      <footer className="store-footer">
        <div className="store-footer-main">
          <Link className="store-brand store-footer-brand" href="/">ATLASEN<span>®</span><small>FASHION HOUSE</small></Link>
          <div><b>KOLEKSİYON</b><Link href="#shop">Collection 001</Link><Link href="/size-guide">Beden rehberi</Link><Link href="/journal">Journal</Link><Link href="/designers">Designer Studio</Link></div>
          <div><b>ATLASEN</b><Link href="#the-house">Marka yaklaşımı</Link><Link href="#early-access">Private access</Link><Link href="/privacy">Gizlilik ve çerezler</Link></div>
          <div><b>İLETİŞİM</b><a href="mailto:studio@atlasen.com">studio@atlasen.com</a><span>İstanbul / Her yer</span></div>
        </div>
        <div className="store-footer-bottom"><span>© 2026 ATLASEN. TÜM HAKLARI SAKLIDIR.</span><span>FORM FOLLOWS ATTITUDE.</span><span>DESIGN IN DEVELOPMENT.</span></div>
      </footer>

      {(savedOpen || bagOpen) && (
        <div className="store-overlay" role="presentation" onClick={() => { setSavedOpen(false); setBagOpen(false); }}>
          <aside className="store-drawer" role="dialog" aria-modal="true" aria-label={savedOpen ? "Favorilerim" : "Alışveriş çantası"} onClick={(event) => event.stopPropagation()}>
            <div className="store-drawer-heading">
              <div><p className="store-eyebrow">{savedOpen ? "YOUR SAVED DESIGNS" : "YOUR SHOPPING BAG"}</p><h2>{savedOpen ? "Favorilerim (" + savedProducts.length + ")" : "Alışveriş çantası"}</h2></div>
              <button type="button" className="store-close" onClick={() => { setSavedOpen(false); setBagOpen(false); }} aria-label="Kapat"><X /></button>
            </div>
            {savedOpen ? (
              savedProducts.length ? (
                <div className="store-saved-list">
                  {savedProducts.map((product) => (
                    <article key={product.slug}>
                      <button type="button" className="store-saved-image" style={{ backgroundImage: "url(" + product.image + ")" }} onClick={() => { setSavedOpen(false); setQuickView(product); }} aria-label={product.name + " tasarımını aç"} />
                      <div><span>{product.code}</span><b>{product.name}</b><button type="button" onClick={() => toggleSaved(product.slug)}>FAVORİLERDEN ÇIKAR</button><Link href={"/products/" + product.slug}>DETAYLAR ↗</Link></div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="store-drawer-empty"><Heart size={30} /><h3>Henüz favori tasarımın yok.</h3><p>Beğendiğin tasarımları kalp simgesiyle kaydedebilirsin.</p><button type="button" onClick={() => setSavedOpen(false)}>KOLEKSİYONU KEŞFET</button></div>
              )
            ) : (
              <div className="store-drawer-empty"><ShoppingBag size={32} /><h3>Alışveriş henüz açılmadı.</h3><p>Collection 001 ürünleri tasarım ve numune geliştirme aşamasında. Üretim, fiyat, beden ve stok onaylandığında gerçek sepet ve ödeme adımları açılacak.</p><Link href="#early-access" onClick={() => setBagOpen(false)}>ÖN LANSMAN LİSTESİNE KATIL <ArrowUpRight size={14} /></Link></div>
            )}
          </aside>
        </div>
      )}

      {quickView && (
        <div className="store-overlay store-modal-overlay" role="presentation" onClick={() => setQuickView(null)}>
          <section className="store-quick-modal" role="dialog" aria-modal="true" aria-label={quickView.name + " hızlı görünüm"} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="store-close store-modal-close" onClick={() => setQuickView(null)} aria-label="Kapat"><X /></button>
            <div className="store-modal-image" style={{ backgroundImage: "url(" + quickView.image + ")" }}><span>AI DESIGN CONCEPT / NOT A PRODUCTION PHOTO</span></div>
            <div className="store-modal-copy">
              <p className="store-eyebrow">{quickView.code} / {quickView.category}</p><h2>{quickView.name}</h2>
              <span className="store-concept-status">PRODUCT DEVELOPMENT / NOT FOR SALE</span>
              <p>{quickView.story}</p>
              <div className="store-modal-spec"><span>KALIP YÖNÜ</span><p>{quickView.fitTarget}</p></div>
              <div className="store-modal-spec"><span>MALZEME YÖNÜ</span><p>{quickView.materialTarget}</p></div>
              <div className="store-modal-actions">
                <Link href={"/products/" + quickView.slug} onClick={() => setQuickView(null)}>TÜM GELİŞTİRME DOSYASI <ArrowUpRight size={14} /></Link>
                <button type="button" onClick={() => toggleSaved(quickView.slug)}><Heart size={16} fill={saved.includes(quickView.slug) ? "currentColor" : "none"} />{saved.includes(quickView.slug) ? "FAVORİLERDE" : "FAVORİLERE EKLE"}</button>
              </div>
              <Link className="store-modal-newsletter" href="#early-access" onClick={() => setQuickView(null)}>LANSMAN HABERİ AL <ArrowRight size={15} /></Link>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
