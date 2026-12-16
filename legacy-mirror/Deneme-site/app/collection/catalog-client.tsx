"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Search, SlidersHorizontal, X } from "lucide-react";
import { type CollectionCategory, type ProductConcept } from "@/lib/catalog";
import WishlistButton from "@/components/wishlist-button";

type Filter = "all" | CollectionCategory;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "TÜM TASARIMLAR" },
  { value: "women", label: "KADIN" },
  { value: "unisex", label: "UNISEX" }
];

export default function CatalogClient({ initialCategory = "all", products }: { initialCategory?: Filter; products: ProductConcept[] }) {
  const [filter, setFilter] = useState<Filter>(initialCategory);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("tr");
    return products.filter((product) => {
      const matchesFilter = filter === "all" || product.category === filter;
      const matchesQuery = !term || [
        product.name,
        product.categoryLabel,
        product.summary,
        product.tag
      ].join(" ").toLocaleLowerCase("tr").includes(term);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, products]);

  return (
    <main className="catalog-page">
      <section className="catalog-hero">
        <div className="catalog-hero-image" />
        <div className="catalog-hero-shade" />
        <div className="catalog-hero-inner">
          <p className="catalog-kicker">ATLASEN / COLLECTION 001</p>
          <h1>The first<br /><em>expression.</em></h1>
          <p>Çağdaş klasik ve rafine sokak kültürünün ilk tasarım çalışmaları.</p>
          <a href="#catalog-grid" className="catalog-scroll">KOLEKSİYONU KEŞFET <ArrowDown size={14} /></a>
        </div>
      </section>

      <section className="catalog-content" id="catalog-grid">
        <div className="catalog-breadcrumb">
          <Link href="/">ATLASEN</Link><span>/</span><span>COLLECTION 001</span>
        </div>
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">THE ATLASEN WARDROBE</p>
            <h2>Collection <em>001</em></h2>
            <p className="catalog-intro">İlk koleksiyonun ürün ve görünüm konseptleri. Her parça, numune ve üretim doğrulamasına göre geliştirilecek.</p>
          </div>
          <div className="catalog-stage">
            <span className="catalog-stage-dot" />
            TASARIM GELİŞTİRME AŞAMASINDA
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-filters" role="group" aria-label="Kategori filtresi">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                className={filter === item.value ? "catalog-filter active" : "catalog-filter"}
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
                {filter === item.value && <span className="filter-marker" />}
              </button>
            ))}
          </div>
          <div className="catalog-search-wrap">
            {searchOpen && (
              <label className="catalog-search">
                <Search size={15} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tasarım ara..." autoFocus />
                {query && <button type="button" onClick={() => setQuery("")} aria-label="Aramayı temizle"><X size={14} /></button>}
              </label>
            )}
            <button className="catalog-search-toggle" type="button" onClick={() => { setSearchOpen((value) => !value); if (searchOpen) setQuery(""); }}>
              <Search size={15} /> <span>ARA</span>
            </button>
          </div>
        </div>

        <div className="catalog-result-line">
          <span>{visibleProducts.length} TASARIM</span>
          <span>STUDIO PREVIEW / 2026</span>
        </div>

        {visibleProducts.length ? (
          <div className="catalog-product-grid">
            {visibleProducts.map((product, index) => (
              <article className="catalog-product" key={product.slug}>
                <div className="catalog-product-media">
                  <Link className="catalog-product-image" href={`/collection/${product.slug}`}>
                    <img src={product.image} alt={product.imageAlt} loading={index < 2 ? "eager" : "lazy"} />
                    <span className="catalog-product-code">{product.code}</span>
                    <span className="catalog-concept-label">TASARIM KONSEPTİ</span>
                    <span className="catalog-product-open"><ArrowUpRight size={19} /></span>
                  </Link>
                  <WishlistButton slug={product.slug} />
                </div>
                <div className="catalog-product-meta">
                  <div>
                    <span className="catalog-product-category">{product.categoryLabel} / {product.tag}</span>
                    <h3><Link href={`/collection/${product.slug}`}>{product.name}</Link></h3>
                    <p>{product.summary}</p>
                  </div>
                  <Link className="catalog-view-link" href={`/collection/${product.slug}`} aria-label={product.name + " detaylarını incele"}>
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
                <div className="catalog-product-status"><span /> {product.stage}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <SlidersHorizontal size={24} />
            <p>Bu filtrelerle eşleşen tasarım bulunamadı.</p>
            <button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>FİLTRELERİ TEMİZLE</button>
          </div>
        )}

        <div className="catalog-note">
          <span>ATLASEN / FORM FOLLOWS ATTITUDE</span>
          <p>Görseller tasarım yönünü anlatan konsept çalışmalardır. Üretim numunesi, nihai ürün ve satışa açılış öncesinde güncellenecek.</p>
        </div>
      </section>
    </main>
  );
}
