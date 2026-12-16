"use client";

import { useMemo, useState } from "react";
import WishlistLink from "@/components/wishlist-link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X
} from "lucide-react";

const media = {
  hero: "https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg",
  women: "https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg",
  unisex: "https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg",
  heart: "https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg"
};

const collectionStories = [
  {
    id: "01",
    slug: "anatomical-heart-zip-hoodie",
    title: "The Anatomical Heart",
    subtitle: "SIGNATURE STUDY",
    category: "İmza tasarım",
    description: "Dışarıdan sakin, yakından karakterli. Formun içinde saklı bir duygu.",
    image: media.heart,
    alt: "Bordo astarlı, anatomik kalp nakışlı siyah ATLASEN fermuarlı hoodie konsepti",
    imageClass: "story-image-heart"
  },
  {
    id: "02",
    slug: "star-map-heavy-tee",
    title: "The Star Map Tee",
    subtitle: "UNISEX / GRAPHIC STUDY",
    category: "Unisex",
    description: "Yıldızlar yönü, ince çizgiler kişisel yolu anlatır.",
    image: "/tee-concept.svg",
    alt: "ATLASEN Star Map Heavy Tee siyah tişört ve yıldız haritası illüstrasyonu",
    imageClass: "story-image-tee"
  },
  {
    id: "03",
    slug: "architectural-panel-trouser",
    title: "The Modern Uniform",
    subtitle: "UNISEX",
    category: "Unisex",
    description: "Günlük kullanım için tasarlanmış, ölçülü ve güçlü silüetler.",
    image: media.unisex,
    alt: "Zeytin tonlarında overshirt ve rahat kesim pantolonlu unisex kombin konsepti",
    imageClass: "story-image-unisex"
  }
];

const designTargets = [
  {
    number: "01",
    title: "Anatomical Heart Zip Hoodie",
    line: "İMZA PARÇA / TASARIM HEDEFİ",
    detail: "350–420 GSM hedef ağırlık",
    notes: "Çift katmanlı yüksek yaka-kapüşon, iki yönlü metal fermuar, bordo iç detay ve yüksek yoğunluklu kalp nakışı."
  },
  {
    number: "02",
    title: "Star Map Heavy Tee",
    line: "GÜNLÜK FORM / TASARIM HEDEFİ",
    detail: "Yaklaşık 230 GSM hedef ağırlık",
    notes: "Boxy-relaxed kalıp, yıldız haritası anlatısı, mikro semboller ve dengeli grafik yerleşimi."
  },
  {
    number: "03",
    title: "Architectural Panel Trouser",
    line: "HAREKET / TASARIM HEDEFİ",
    detail: "300–380 GSM hedef ağırlık",
    notes: "Rahat geniş paça, ergonomik panel dikişleri ve hareketi kısıtlamayan mimari kesim."
  }
];

const principles = [
  { number: "01", title: "Form", text: "Net silüetler, dengeli oranlar ve mimari çizgiler." },
  { number: "02", title: "Function", text: "Gerçek hayatta rahat hareket eden, giyilebilir tasarım." },
  { number: "03", title: "Feeling", text: "Yakından fark edilen malzeme, doku ve işçilik." }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("tr");
    if (!normalized) return collectionStories;
    return collectionStories.filter((item) =>
      [item.title, item.subtitle, item.category, item.description].join(" ").toLocaleLowerCase("tr").includes(normalized)
    );
  }, [query]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="site-shell">
      <div className="announcement-bar">
        <span>ATLASEN STUDIO</span>
        <span className="announcement-divider" />
        <span>FIRST COLLECTION / IN DEVELOPMENT</span>
        <span className="announcement-spacer" />
        <span>ISTANBUL — WORLDWIDE</span>
      </div>

      <header className="site-header">
        <button
          className="mobile-menu-button icon-control"
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <a className="brand-mark" href="#top" aria-label="ATLASEN ana sayfa">
          ATLASEN<span>®</span>
        </a>

        <nav className="primary-nav" aria-label="Ana menü">
          <a href="/collection">KOLEKSİYON</a>
          <a href="/collection?category=women">KADIN</a>
          <a href="/collection?category=unisex">UNISEX</a>
          <a href="#atelier">ATELIER</a>
        </nav>

        <div className="header-actions">
          <button
            className="header-search icon-control"
            aria-label="Koleksiyonda ara"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((value) => !value)}
          >
            <Search size={17} />
            <span>ARA</span>
          </button>
          <a className="header-journal" href="/collection">SHOP ALL</a>
          <WishlistLink />
          <a className="header-bag" href="/collection" aria-label="Koleksiyonu aç">
            <ShoppingBag size={17} />
            <span>SHOP COLLECTION</span>
          </a>
        </div>

        {menuOpen && (
          <div className="mobile-nav">
            <a href="/collection" onClick={closeMenu}>KOLEKSİYON <ArrowUpRight size={16} /></a>
            <a href="/collection?category=women" onClick={closeMenu}>KADIN <ArrowUpRight size={16} /></a>
            <a href="/collection?category=unisex" onClick={closeMenu}>UNISEX <ArrowUpRight size={16} /></a>
            <a href="/wishlist" onClick={closeMenu}>FAVORİLER <ArrowUpRight size={16} /></a>
            <a href="#atelier" onClick={closeMenu}>ATELIER <ArrowUpRight size={16} /></a>
            <a href="#journal" onClick={closeMenu}>JOURNAL <ArrowUpRight size={16} /></a>
          </div>
        )}
      </header>

      {searchOpen && (
        <section className="search-drawer" aria-label="Koleksiyon araması">
          <div className="search-drawer-inner">
            <Search size={19} />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Koleksiyonda ara: kadın, unisex, hoodie..."
              aria-label="Arama"
            />
            <span className="search-count">{searchResults.length} SONUÇ</span>
            <button className="icon-control" onClick={() => { setSearchOpen(false); setQuery(""); }} aria-label="Aramayı kapat">
              <X size={19} />
            </button>
          </div>
          {query.trim() && (
            <div className="search-results">
              {searchResults.length ? searchResults.map((result) => (
                <a key={result.id} href="/collection" onClick={() => setSearchOpen(false)}>
                  <span>{result.category}</span>
                  <strong>{result.title}</strong>
                  <ArrowUpRight size={15} />
                </a>
              )) : <p>Bu aramayla eşleşen bir tasarım bulunamadı.</p>}
            </div>
          )}
        </section>
      )}

      <section className="hero" id="top">
        <img
          className="hero-photo"
          src={media.hero}
          alt="ATLASEN ilk koleksiyonu için kadın ve unisex tasarım görünümleri"
          fetchPriority="high"
        />
        <div className="hero-overlay" />
        <div className="hero-topline">
          <span>ATLASEN — COLLECTION 001</span>
          <span>CONTEMPORARY CLASSIC / STREET CULTURE</span>
        </div>

        <div className="hero-content">
          <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> THE ART OF CONTRAST</p>
          <h1>FORM FOLLOWS<br /><em>ATTITUDE.</em></h1>
          <p className="hero-description">
            Çağdaş klasik ile modern sokak kültürünün kesişiminde.
            Her gün giyilmek, yakından fark edilmek için tasarlandı.
          </p>
          <div className="hero-buttons">
            <a className="button button-light" href="/collection">İLK KOLEKSİYONU KEŞFET <ArrowUpRight size={16} /></a>
            <a className="hero-text-link" href="#philosophy">ATLASEN’İ TANI <ArrowDown size={14} /></a>
          </div>
        </div>

        <div className="hero-edition">
          <span className="edition-number">001</span>
          <span className="edition-rule" />
          <span>DESIGNED WITH INTENTION</span>
        </div>
        <div className="hero-bottomline">
          <span>01 — 03 / THE FIRST STUDY</span>
          <span>SCROLL TO EXPLORE <ArrowDown size={14} /></span>
        </div>
      </section>

      <div className="brand-ribbon" aria-label="ATLASEN tasarım yaklaşımı">
        <div className="brand-ribbon-track">
          <span>CONTEMPORARY CLASSIC</span><i>✳</i>
          <span>REFINED STREET CULTURE</span><i>✳</i>
          <span>ARCHITECTURAL DETAILS</span><i>✳</i>
          <span>BUILT TO BE WORN</span><i>✳</i>
          <span>CONTEMPORARY CLASSIC</span><i>✳</i>
          <span>REFINED STREET CULTURE</span><i>✳</i>
          <span>ARCHITECTURAL DETAILS</span><i>✳</i>
          <span>BUILT TO BE WORN</span><i>✳</i>
        </div>
      </div>

      <section className="shop-preview section-wrap" id="shop">
        <div className="shop-preview-head">
          <div>
            <p className="eyebrow">COLLECTION 001 / STUDIO EDIT</p>
            <h2>Designed to be<br /><em>worn differently.</em></h2>
          </div>
          <div className="shop-preview-intro">
            <span className="shop-preview-status"><i /> DESIGN PREVIEW — NOT YET FOR SALE</span>
            <p>İlk ATLASEN seçkisi. Ürün geliştirme aşamasındaki dört tasarım; gerçek üretim, fiyat ve stok bilgileri kesinleştiğinde satışa açılacak.</p>
            <a className="text-link" href="/collection">TÜM TASARIMLARI İNCELE <ArrowUpRight size={15} /></a>
          </div>
        </div>
        <div className="shop-product-grid">
          <a className="shop-product-card" href="/collection/anatomical-heart-zip-hoodie">
            <div className="shop-product-image"><img src={media.heart} alt="Anatomical Heart Zip Hoodie tasarım konsepti" loading="lazy" /><span className="shop-product-index">01 / SIGNATURE</span><span className="shop-product-open"><ArrowUpRight size={18} /></span></div>
            <div className="shop-product-meta"><div><span>UNISEX / OUTERWEAR</span><h3>Anatomical Heart Zip Hoodie</h3></div><span className="shop-product-state">CONCEPT</span></div>
            <p>Yüksek yaka, bordo iç detay ve anatomik nakış çalışması.</p>
          </a>
          <a className="shop-product-card" href="/collection/star-map-heavy-tee">
            <div className="shop-product-image shop-product-image-tee"><img src="/tee-concept.svg" alt="Star Map Heavy Tee tasarım illüstrasyonu" loading="lazy" /><span className="shop-product-index">02 / GRAPHIC STUDY</span><span className="shop-product-open"><ArrowUpRight size={18} /></span></div>
            <div className="shop-product-meta"><div><span>UNISEX / JERSEY</span><h3>Star Map Heavy Tee</h3></div><span className="shop-product-state">CONCEPT</span></div>
            <p>Yıldız geometrisi ve kişisel yön fikrinden doğan grafik dil.</p>
          </a>
          <a className="shop-product-card" href="/collection/architectural-panel-trouser">
            <div className="shop-product-image"><img src={media.unisex} alt="Architectural Panel Trouser tasarım konsepti" loading="lazy" /><span className="shop-product-index">03 / MODERN UNIFORM</span><span className="shop-product-open"><ArrowUpRight size={18} /></span></div>
            <div className="shop-product-meta"><div><span>UNISEX / TROUSERS</span><h3>Architectural Panel Trouser</h3></div><span className="shop-product-state">CONCEPT</span></div>
            <p>Geniş paça, ergonomik panel ve hareket odaklı form.</p>
          </a>
          <a className="shop-product-card" href="/collection/sculpted-tailoring-blazer">
            <div className="shop-product-image"><img src={media.women} alt="Sculpted Tailoring Blazer tasarım konsepti" loading="lazy" /><span className="shop-product-index">04 / FORM STUDY</span><span className="shop-product-open"><ArrowUpRight size={18} /></span></div>
            <div className="shop-product-meta"><div><span>WOMENSWEAR / TAILORING</span><h3>Sculpted Tailoring Blazer</h3></div><span className="shop-product-state">CONCEPT</span></div>
            <p>Yapılandırılmış omuz ve dengeli, zamansız terzilik yorumu.</p>
          </a>
        </div>
        <div className="shop-preview-foot"><span>FOUR DESIGN STUDIES / ONE HOUSE</span><a href="/collection">EXPLORE COLLECTION <ArrowUpRight size={15} /></a></div>
      </section>

      <section className="category-section section-wrap" id="collection">
        <div className="section-overline">
          <span>02 / EXPLORE THE COLLECTION</span>
          <span>WOMEN & UNISEX</span>
        </div>
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">THE ATLASEN WARDROBE</p>
            <h2>İki ifade.<br /><em>Tek bir tasarım dili.</em></h2>
          </div>
          <p className="section-heading-note">Günlük hayat için geliştirilen, tek başına da birlikte de güçlü duran formlar.</p>
        </div>

        <div className="category-grid">
          <a className="category-card category-women" id="women" href="/collection?category=women">
            <img src={media.women} alt="ATLASEN kadın koleksiyonu için espresso ceket ve taş pantolon görünümü" loading="lazy" />
            <div className="category-shade" />
            <div className="category-index">01 / WOMENSWEAR</div>
            <div className="category-bottom">
              <div><h3>Women</h3><p>Contemporary classic, yeniden yorumlandı.</p></div>
              <span className="round-arrow"><ArrowUpRight size={21} /></span>
            </div>
          </a>
          <a className="category-card category-unisex" id="unisex" href="/collection?category=unisex">
            <img src={media.unisex} alt="ATLASEN unisex koleksiyonu için zeytin overshirt ve koyu pantolon görünümü" loading="lazy" />
            <div className="category-shade" />
            <div className="category-index">02 / UNISEX</div>
            <div className="category-bottom">
              <div><h3>Unisex</h3><p>Modern uniform. Kişisel ifade.</p></div>
              <span className="round-arrow"><ArrowUpRight size={21} /></span>
            </div>
          </a>
        </div>
      </section>

<section className="signature-section section-wrap" id="signature">
        <div className="section-overline">
          <span>04 / THE SIGNATURE PIECE</span>
          <span>ANATOMICAL HEART — THE ART OF CONTRAST</span>
        </div>
        <div className="signature-layout">
          <div className="signature-visual">
            <img src={media.heart} alt="Siyah fermuarlı hoodie üzerinde bordo astar ve anatomik kalp nakışı detaylı tasarım konsepti" loading="lazy" />
            <span className="visual-caption">STUDIO IMAGE / DESIGN CONCEPT 001</span>
            <span className="visual-mark">A.</span>
          </div>
          <div className="signature-copy">
            <p className="eyebrow">FORM FOLLOWS ATTITUDE</p>
            <h2>İçeride<br /><em>başka bir dünya.</em></h2>
            <p className="signature-lead">
              Anatomik kalp; iç dünyayı, yıldızlar yönü ve hayalleri, geometrik çizgiler
              ise kişisel yolu temsil eder. İlk bakışta yalın, yaklaştıkça katmanlı.
            </p>
            <div className="signature-details">
              <div><span>01</span><p><strong>Görünür sadelik</strong>Güçlü silüet, ölçülü grafik dili.</p></div>
              <div><span>02</span><p><strong>İç detay</strong>Bordo astar, özel etiket ve metal donanım.</p></div>
              <div><span>03</span><p><strong>İşçilik</strong>Yüksek yoğunluklu nakış ve ergonomik dikişler.</p></div>
            </div>
            <a className="text-link" href="#design-specs">TASARIM HEDEFLERİNİ GÖR <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

<section className="spec-section section-wrap" id="design-specs">
        <div className="section-overline">
          <span>05 / PRODUCT DEVELOPMENT</span>
          <span>DESIGN TARGETS — NOT FINAL SPECS</span>
        </div>
        <div className="spec-heading">
          <div><p className="eyebrow">THOUGHTFUL BY DESIGN</p><h2>Detayda fark.<br /><em>Giyimde rahatlık.</em></h2></div>
          <p>Teknik değerler üretim numunesi, kumaş tedariki ve kullanım testleriyle kesinleştirilecek tasarım hedefleridir.</p>
        </div>
        <div className="spec-list">
          {designTargets.map((item) => (
            <article className="spec-row" key={item.number}>
              <span className="spec-number">{item.number}</span>
              <div className="spec-title"><span>{item.line}</span><h3>{item.title}</h3></div>
              <p className="spec-notes">{item.notes}</p>
              <div className="spec-weight">{item.detail}</div>
              <ArrowUpRight className="spec-arrow" size={18} />
            </article>
          ))}
        </div>
      </section>

<section className="intro-section section-wrap" id="philosophy">
        <div className="section-overline">
          <span>01 / THE ATLASEN PHILOSOPHY</span>
          <span>DESIGNED IN ISTANBUL</span>
        </div>
        <div className="intro-layout">
          <div className="intro-heading">
            <p className="eyebrow">A DIFFERENT KIND OF UNIFORM</p>
            <h2>Sade görünür.<br /><em>Yakından anlatır.</em></h2>
          </div>
          <div className="intro-copy">
            <p>
              ATLASEN; çağdaş klasik giyimin rafine çizgisini, modern sokak giyiminin
              özgür tavrıyla bir araya getirir. Amacımız yalnızca iyi görünen parçalar
              değil; karakteri, konforu ve detayları birlikte taşıyan tasarımlar yaratmak.
            </p>
            <p>
              Her dikişin, her dokunun ve her oranın bir nedeni olmalı. Dışarıdan
              yalın; yakından özgün.
            </p>
            <a className="text-link" href="#atelier">TASARIM YAKLAŞIMIMIZ <ArrowUpRight size={16} /></a>
          </div>
        </div>
        <div className="principle-row">
          {principles.map((item) => (
            <div className="principle" key={item.number}>
              <span>{item.number}</span>
              <div><strong>{item.title}</strong><p>{item.text}</p></div>
            </div>
          ))}
        </div>
      </section>

<section className="atelier-section" id="atelier">
        <div className="atelier-inner section-wrap">
          <div className="atelier-topline"><span>06 / ATLASEN ATELIER</span><span>FROM IDEA TO OBJECT</span></div>
          <div className="atelier-content">
            <p className="eyebrow eyebrow-light"><Sparkles size={14} /> THE HOUSE OF CREATION</p>
            <h2>Bir marka değil.<br /><em>Bir tasarım evi.</em></h2>
            <p>
              ATLASEN’in uzun vadeli vizyonu; kendi tasarım dilini, ürün geliştirme
              sistemini, üretim ağını ve yaratıcı topluluğunu kuran bağımsız bir moda evi.
            </p>
            <div className="atelier-points">
              <span><Check size={15} /> Özgün tasarım ve marka kimliği</span>
              <span><Check size={15} /> Kontrollü ürün geliştirme ve üretim</span>
              <span><Check size={15} /> Tasarımcılarla açık iş birliği modeli</span>
            </div>
            <a className="button button-light" href="#journal">ATLASEN’İN YAKLAŞIMI <ArrowUpRight size={16} /></a>
          </div>
          <div className="atelier-seal"><span>ATLASEN</span><i>®</i><small>INDEPENDENT<br />FASHION HOUSE</small></div>
        </div>
      </section>

<section className="journal-section section-wrap" id="journal">
        <div className="section-overline">
          <span>07 / NOTES FROM THE STUDIO</span>
          <span>PROCESS / MATERIAL / CULTURE</span>
        </div>
        <div className="journal-layout">
          <div><p className="eyebrow">BEHIND THE FORM</p><h2>İlhamdan<br /><em>ürüne.</em></h2></div>
          <div className="journal-copy">
            <p>
              Koleksiyon geliştirme süreci yalnızca bir görünüm seçmekten ibaret değil.
              Kalıp, kumaş gramajı, dikiş geometrisi, aksesuar, astar ve kullanım testleri
              aynı tasarım kararının parçaları.
            </p>
            <a className="text-link" href="#design-specs">GELİŞTİRME NOTLARINI İNCELE <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

<section className="closing-section">
        <div className="closing-image">
          <img src={media.hero} alt="ATLASEN koleksiyonunun kadın ve unisex ortak stil dili" loading="lazy" />
          <div className="closing-shade" />
        </div>
        <div className="closing-copy">
          <p className="eyebrow eyebrow-light">ATLASEN / EST. IN INTENTION</p>
          <h2>Wear your<br /><em>own direction.</em></h2>
          <a className="button button-light" href="#top">BAŞA DÖN <ArrowUpRight size={16} /></a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="footer-wordmark" href="#top">ATLASEN<span>®</span></a>
            <p>FORM FOLLOWS ATTITUDE.</p>
            <span className="footer-location">ISTANBUL — WORLDWIDE</span>
          </div>
          <div className="footer-column"><span>EXPLORE</span><a href="#collection">Koleksiyon</a><a href="#women">Kadın</a><a href="#unisex">Unisex</a><a href="#signature">İmza tasarım</a></div>
          <div className="footer-column"><span>THE HOUSE</span><a href="#philosophy">Felsefe</a><a href="#atelier">Atelier</a><a href="#journal">Journal</a><a href="#design-specs">Ürün geliştirme</a></div>
          <div className="footer-note"><span>THE FIRST COLLECTION</span><p>Yeni formlar, malzemeler ve ATLASEN dünyasından notlar için bizi takipte kalın.</p><a href="#top">YUKARI DÖN <ArrowUpRight size={14} /></a></div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ATLASEN. ALL RIGHTS RESERVED.</span>
          <span>INDEPENDENT FASHION HOUSE</span>
          <span>DESIGNED WITH INTENTION.</span>
        </div>
      </footer>
    </main>
  );
}
