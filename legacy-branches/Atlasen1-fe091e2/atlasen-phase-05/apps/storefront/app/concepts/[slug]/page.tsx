import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { designConcepts, getDesignConcept } from '../../../lib/concepts';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return designConcepts.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getDesignConcept(slug);
  if (!item) return { title: 'Tasarım bulunamadı' };
  return {
    title: `${item.name} — Design Concept | ATLASEN`,
    description: item.summary,
    openGraph: { title: `${item.name} | ATLASEN`, description: item.summary, images: [{ url: item.image, alt: item.imageAlt }] }
  };
}

export default async function DesignConceptPage({ params }: Props) {
  const { slug } = await params;
  const item = getDesignConcept(slug);
  if (!item) notFound();
  const related = designConcepts.filter((concept) => concept.slug !== item.slug).slice(0, 3);

  return (
    <main className="concept-detail-page">
      <header className="concept-detail-header">
        <Link className="concept-wordmark" href="/">ATLASEN<span>®</span></Link>
        <nav aria-label="Konsept navigasyonu">
          <Link href="/products">Koleksiyon</Link>
          <Link href="/products?category=women">Kadın</Link>
          <Link href="/products?category=unisex">Unisex</Link>
          <Link href="/account">Hesap</Link>
        </nav>
      </header>
      <div className="concept-detail-breadcrumb">
        <Link href="/">ATLASEN</Link><span>/</span><Link href="/">COLLECTION 001</Link><span>/</span><span>{item.code}</span>
      </div>
      <section className="concept-detail-layout">
        <div className="concept-detail-media">
          <img src={item.image} alt={item.imageAlt} fetchPriority="high" />
          <span>DESIGN STUDY / NOT FOR SALE</span>
        </div>
        <div className="concept-detail-copy">
          <p className="concept-detail-kicker">{item.category} / {item.tag}</p>
          <p className="concept-detail-code">ATLASEN — {item.code}</p>
          <h1>{item.name}</h1>
          <p className="concept-detail-summary">{item.summary}</p>
          <div className="concept-detail-status"><span>DESIGN CONCEPT</span><strong>{item.stage}</strong></div>
          <p className="concept-detail-story">{item.story}</p>
          <div className="concept-detail-specs">
            <div><span>MATERIAL TARGET</span><p>{item.materialTarget}</p></div>
            <div><span>FIT TARGET</span><p>{item.fitTarget}</p></div>
            {item.weight ? <div><span>WEIGHT TARGET</span><p>{item.weight}</p></div> : null}
          </div>
          <div className="concept-detail-features">
            <h2>Tasarım detayları</h2>
            {item.details.map((detail) => <p key={detail}><span aria-hidden="true">＋</span>{detail}</p>)}
          </div>
          <div className="concept-detail-notice">
            <strong>Henüz satışta değil.</strong>
            <p>Bu görsel ve ürün anlatımı tasarım geliştirme ön izlemesidir. Numune, ölçü, materyal, kalite ve fiyat doğrulanmadan sipariş alınmaz; stok veya teslim tarihi iddiası içermez.</p>
            <Link href="/contact">ATLASEN ile iletişime geç ↗</Link>
          </div>
        </div>
      </section>
      <section className="concept-related">
        <div><span>CONTINUE EXPLORING</span><h2>Diğer <em>tasarımlar.</em></h2></div>
        <div className="concept-related-grid">
          {related.map((concept) => <Link className="concept-related-card" href={`/concepts/${concept.slug}`} key={concept.slug}>
            <div><img src={concept.image} alt={concept.imageAlt} loading="lazy" /></div>
            <span>{concept.category} / {concept.code}</span><strong>{concept.name}</strong><small>DESIGN CONCEPT ↗</small>
          </Link>)}
        </div>
      </section>
    </main>
  );
}
