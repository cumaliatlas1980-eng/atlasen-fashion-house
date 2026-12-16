import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { getCatalogProductBySlug, getCatalogProducts } from "@/lib/catalog-repository";
import { notFound } from "next/navigation";
import WishlistButton from "@/components/wishlist-button";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);
  if (!product) return { title: "Tasarım bulunamadı" };
  return {
    title: product.name,
    description: product.summary,
    openGraph: {
      title: `${product.name} | ATLASEN`,
      description: product.summary,
      images: [{ url: product.image, alt: product.imageAlt }]
    }
  };
}

export default async function ProductConceptPage({ params }: Props) {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);
  if (!product) notFound();

  const related = (await getCatalogProducts()).filter((item) => item.slug !== product.slug);

  return (
    <main className="product-detail-page">
      <div className="product-detail-breadcrumb">
        <Link href="/"><ArrowLeft size={14} /> ATLASEN</Link>
        <span>/</span>
        <Link href="/collection">COLLECTION 001</Link>
        <span>/</span>
        <span>{product.code}</span>
      </div>

      <section className="product-detail-grid">
        <div className="product-detail-gallery">
          <div className="product-detail-main-image">
            <img src={product.image} alt={product.imageAlt} />
            <span className="product-detail-image-label">STUDIO PREVIEW / DESIGN CONCEPT</span>
          </div>
        </div>

        <div className="product-detail-information">
          <p className="product-detail-category">{product.categoryLabel} / {product.tag}</p>
          <p className="product-detail-code">ATLASEN — {product.code}</p>
          <div className="product-detail-title-row"><h1>{product.name}</h1><WishlistButton slug={product.slug} className="product-detail-wishlist" /></div>
          <p className="product-detail-summary">{product.summary}</p>

          <div className="product-detail-status">
            <span className="product-detail-status-dot" />
            <div><strong>ÜRÜN GELİŞTİRME AŞAMASINDA</strong><small>{product.stage}</small></div>
          </div>

          <p className="product-detail-story">{product.story}</p>

          <div className="product-detail-specs">
            <div><span>KUMAŞ HEDEFİ</span><p>{product.materialTarget}</p></div>
            <div><span>KALIP HEDEFİ</span><p>{product.fitTarget}</p></div>
            {product.targetWeight && <div><span>GRAMaj HEDEFİ</span><p>{product.targetWeight}</p></div>}
          </div>

          <Link className="product-fit-link" href="/size-guide">BEDEN VE KALIP REHBERİ <ArrowUpRight size={14} /></Link>

          <div className="product-detail-features">
            <h2>Tasarım detayları</h2>
            {product.signatureDetails.map((item) => (
              <p key={item}><Check size={15} /> {item}</p>
            ))}
          </div>

          <div className="product-detail-callout">
            <strong>Henüz satışta değil.</strong>
            <p>Bu sayfa tasarım ve ürün geliştirme ön izlemesidir. Numune, ölçü tablosu, malzeme ve fiyat doğrulanmadan sipariş alınmaz.</p>
            <Link href="/collection">DİĞER TASARIMLARA DÖN <ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="related-concepts">
        <div className="related-heading"><span>CONTINUE EXPLORING</span><h2>Diğer <em>tasarımlar.</em></h2></div>
        <div className="related-grid">
          {related.map((item) => (
            <Link className="related-card" href={`/collection/${item.slug}`} key={item.slug}>
              <img src={item.image} alt={item.imageAlt} loading="lazy" />
              <span>{item.categoryLabel} / {item.code}</span>
              <strong>{item.name}</strong>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
