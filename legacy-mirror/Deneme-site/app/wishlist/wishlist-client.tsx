"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Heart, Trash2 } from "lucide-react";
import type { ProductConcept } from "@/lib/catalog";
import WishlistButton from "@/components/wishlist-button";

const STORAGE_KEY = "atlasen:wishlist:v1";
const CHANGE_EVENT = "atlasen:wishlist-change";

function readWishlist(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export default function WishlistClient({ products }: { products: ProductConcept[] }) {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSavedSlugs(readWishlist());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const savedProducts = useMemo(
    () => savedSlugs.map((slug) => products.find((product) => product.slug === slug)).filter((product): product is ProductConcept => Boolean(product)),
    [savedSlugs, products]
  );

  function clearWishlist() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setSavedSlugs([]);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      setSavedSlugs([]);
    }
  }

  return (
    <main className="wishlist-page">
      <div className="wishlist-page-top">
        <Link href="/">ATLASEN®</Link>
        <span>FORM FOLLOWS ATTITUDE.</span>
      </div>
      <section className="wishlist-page-content">
        <div className="wishlist-breadcrumb"><Link href="/">ATLASEN</Link><span>/</span><span>FAVORİLER</span></div>
        <div className="wishlist-heading">
          <div>
            <p className="eyebrow">YOUR PERSONAL EDIT</p>
            <h1>Kaydettiklerin.<br /><em>Bir arada.</em></h1>
          </div>
          <span className="wishlist-total">{savedProducts.length.toString().padStart(2, "0")} / SAVED</span>
        </div>
        {savedProducts.length ? (
          <>
            <div className="wishlist-toolbar">
              <span>{savedProducts.length} TASARIM KAYDEDİLDİ</span>
              <button type="button" onClick={clearWishlist}><Trash2 size={13} /> TÜMÜNÜ TEMİZLE</button>
            </div>
            <div className="wishlist-grid">
              {savedProducts.map((product) => (
                <article className="catalog-product" key={product.slug}>
                  <div className="catalog-product-media">
                    <Link className="catalog-product-image" href={`/collection/${product.slug}`}>
                      <img src={product.image} alt={product.imageAlt} loading="lazy" />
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
          </>
        ) : (
          <div className="wishlist-empty">
            <Heart size={27} strokeWidth={1.2} />
            <h2>Henüz bir seçim yapmadın.</h2>
            <p>Beğendiğin tasarımları kalp simgesiyle kaydet. Burada tek bir listede buluşsunlar.</p>
            <Link className="button system-primary-button" href="/collection">KOLEKSİYONU KEŞFET <ArrowUpRight size={16} /></Link>
          </div>
        )}
        <p className="wishlist-storage-note">Favoriler bu tarayıcıda saklanır. Hesaplar arasında senkronizasyon, üye hesabı altyapısı tamamlandığında eklenecek.</p>
      </section>
    </main>
  );
}
