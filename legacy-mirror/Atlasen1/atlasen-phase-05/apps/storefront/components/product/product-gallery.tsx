'use client';

import { useState } from 'react';

/* eslint-disable @next/next/no-img-element -- public CDN hosts are configured at runtime. */
type ProductImage = { imageUrl: string | null; altText: string | null };

export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const usable = images.filter((image): image is { imageUrl: string; altText: string | null } => typeof image.imageUrl === 'string');
  const [activeIndex, setActiveIndex] = useState(0);
  const active = usable[activeIndex] ?? usable[0];

  return <section className="product-gallery" aria-label={`${productName} ürün görselleri`}>
    <div className="product-gallery-main">
      {active ? <img key={active.imageUrl} src={active.imageUrl} alt={active.altText ?? productName} fetchPriority="high" decoding="async" />
        : <div className="product-detail-art product-gallery-placeholder"><span>ATLASEN / OBJECT STUDY</span><strong>{productName.slice(0, 1).toUpperCase()}</strong></div>}
      <span className="product-gallery-index">{usable.length > 0 ? `${String(activeIndex + 1).padStart(2, '0')} / ${String(usable.length).padStart(2, '0')}` : 'IMAGE / PENDING'}</span>
    </div>
    {usable.length > 1 ? <div className="product-gallery-thumbnails" role="group" aria-label="Görsel seçimi">
      {usable.map((image, index) => <button type="button" key={image.imageUrl} className={index === activeIndex ? 'is-active' : ''} onClick={() => setActiveIndex(index)} aria-label={`${productName} görsel ${index + 1}`} aria-pressed={index === activeIndex}>
        <img src={image.imageUrl} alt="" loading="lazy" decoding="async" />
      </button>)}
    </div> : null}
  </section>;
}
