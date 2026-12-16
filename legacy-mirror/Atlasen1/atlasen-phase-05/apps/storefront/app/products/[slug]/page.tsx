/* eslint-disable @next/next/no-img-element -- CDN host is runtime-configured and images are served unoptimized. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProduct } from '../../../lib/catalog';
import { formatMoneyMinor } from '../../../lib/format-money';
import { getPublicApiOrigin } from '../../../lib/public-api';
import { AddToCart } from '../../../components/cart/add-to-cart';
import { ProductGallery } from '../../../components/product/product-gallery';
import { ProductReviews } from '../../../components/product/product-reviews';
import { ServiceIcon } from '../../../components/ui/service-icon';
import '../../cart/cart.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };
const fitProfileLabels: Record<string, string> = { SLIM: 'Slim', REGULAR: 'Regular', RELAXED: 'Relaxed', OVERSIZED: 'Oversized' };
const stretchLabels: Record<string, string> = { NONE: 'Esnemez', LOW: 'Az esnek', MEDIUM: 'Orta esnek', HIGH: 'Yüksek esneklik' };
const measurementLabels: Record<string, string> = { chest: 'Göğüs', waist: 'Bel', hip: 'Basen', length: 'Boy', shoulder: 'Omuz', sleeve: 'Kol', inseam: 'İç bacak', hem: 'Paça / etek ucu', rise: 'Ağ yüksekliği' };
function describeVariant(options: unknown): string {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return 'Varyant';
  const source = options as Record<string, unknown>;
  const preferred = ['size', 'color'];
  const entries = [...preferred.filter((key) => typeof source[key] === 'string').map((key) => [key, source[key]] as const), ...Object.entries(source).filter(([key, value]) => !preferred.includes(key) && typeof value === 'string')];
  return entries.map(([key, value]) => `${key === 'size' ? 'Beden' : key === 'color' ? 'Renk' : key}: ${value}`).join(' · ') || 'Varyant';
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || product === 'unavailable') return { title: 'Ürün' };
  return { title: product.name, description: product.shortDescription ?? undefined, alternates: { canonical: `/products/${encodeURIComponent(product.slug)}` } };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (product === null) notFound();
  if (product === 'unavailable') return <main className="product-page"><Link href="/products">← Ürünlere dön</Link><h1>Ürün bilgisi şu anda alınamıyor.</h1><p>Katalog servisine ulaşılamıyor. Fiyat ve stok bilgisi gösterilmedi.</p></main>;
  const pricedVariants = product.variants.filter((variant) => variant.price !== null);
  const startingPrice = pricedVariants.reduce<typeof pricedVariants[number] | null>((lowest, variant) =>
    !lowest || BigInt(variant.price!.amountMinor) < BigInt(lowest.price!.amountMinor) ? variant : lowest, null);
  const price = startingPrice?.price;
  return <main className="product-page">
    <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><div className="catalog-header-actions"><Link className="catalog-back" href="/fit-guide">Beden rehberi</Link><Link className="catalog-back" href="/cart">Sepet</Link><Link className="catalog-back" href="/products">← Shop</Link></div></header>
    <div className="product-detail-grid"><ProductGallery images={product.media} productName={product.name} /><section className="product-detail-info"><p className="eyebrow">PRODUCT / {product.slug}</p><h1>{product.name}</h1>{product.shortDescription && <p>{product.shortDescription}</p>}<p className="product-detail-price">{price ? `Başlangıç fiyatı ${formatMoneyMinor(price.amountMinor, price.currency, 'tr-TR')}` : 'Fiyat bilgisi yayınlanmadı'}</p><AddToCart apiBase={getPublicApiOrigin()} variants={product.variants} /><div className="product-confidence-links"><Link href="/fit-guide"><ServiceIcon name="ruler" /><span><strong>Beden ve kalıp rehberi</strong><small>Ölçüm ve siluet seçimi</small></span></Link><Link href="/care"><ServiceIcon name="material" /><span><strong>Materyal ve bakım</strong><small>Ürünü uzun süre koru</small></span></Link><Link href="/returns"><ServiceIcon name="refresh" /><span><strong>İade ve değişim</strong><small>Satış sonrası süreç</small></span></Link></div><p className="product-detail-note">Sepet miktarı gerçek API üzerinden yönetilir. Sepete ekleme stok rezervasyonu oluşturmaz; stok ve fiyat checkout aşamasında yeniden doğrulanır. Güvenli ödeme henüz etkin değildir.</p><h2>Ürün özellikleri</h2>{product.description && <p>{product.description}</p>}{product.materialSummary && <p><strong>Materyal:</strong> {product.materialSummary}</p>}{product.careInstructions && <p><strong>Bakım:</strong> {product.careInstructions}</p>}
      {product.fit ? <section className="product-fit-panel" aria-labelledby="product-fit-title"><p className="eyebrow">VERIFIED FIT DATA</p><h2 id="product-fit-title">Kalıp ve kumaş bilgisi</h2><dl className="product-fit-facts">{product.fit.profileCode ? <div><dt>Kalıp</dt><dd>{fitProfileLabels[product.fit.profileCode] ?? product.fit.profileCode}</dd></div> : null}{product.fit.stretchLevelCode ? <div><dt>Esneklik</dt><dd>{stretchLabels[product.fit.stretchLevelCode] ?? product.fit.stretchLevelCode}</dd></div> : null}{product.fit.fabricWeightGsm ? <div><dt>Kumaş ağırlığı</dt><dd>{product.fit.fabricWeightGsm} g/m²</dd></div> : null}</dl>{product.fit.fitNote ? <p>{product.fit.fitNote}</p> : null}{product.fit.measurementMethodNote ? <p className="product-detail-note"><strong>Ölçüm yöntemi:</strong> {product.fit.measurementMethodNote}</p> : null}{product.fit.measurementToleranceMm !== null ? <p className="product-detail-note">Belirtilen tolerans: ±{(product.fit.measurementToleranceMm / 10).toLocaleString('tr-TR')} cm.</p> : null}<small>Bu bilgiler {new Date(product.fit.verifiedAt).toLocaleDateString('tr-TR')} tarihinde doğrulanmış veri sürümüne aittir{product.fit.revision ? ` (${product.fit.revision})` : ''}. Vücut ölçüsü ile giysi ölçüsünü birbirinin yerine kullanma.</small></section> : null}
      {product.variants.some((variant) => variant.garmentMeasurements) ? <section className="product-measurements-panel" aria-labelledby="product-measurements-title"><h2 id="product-measurements-title">Varyanta göre ürün ölçüleri</h2><p>Tablo, ürünün kendi ölçülerini santimetre cinsinden gösterir; vücut ölçüsü değildir. Her ölçüm için yöntem ve varsa tolerans yukarıdaki doğrulanmış notlarda belirtilir.</p><div className="product-measurements-scroll"><table><thead><tr><th scope="col">Varyant</th>{Object.keys(measurementLabels).filter((key) => product.variants.some((variant) => variant.garmentMeasurements?.measurements[key] !== undefined)).map((key) => <th scope="col" key={key}>{measurementLabels[key]}</th>)}</tr></thead><tbody>{product.variants.filter((variant) => variant.garmentMeasurements).map((variant) => <tr key={variant.id}><th scope="row">{describeVariant(variant.options)}</th>{Object.keys(measurementLabels).filter((key) => product.variants.some((item) => item.garmentMeasurements?.measurements[key] !== undefined)).map((key) => <td key={key}>{variant.garmentMeasurements?.measurements[key] !== undefined ? `${variant.garmentMeasurements.measurements[key]} cm` : '—'}</td>)}</tr>)}</tbody></table></div></section> : null}
      <p className="product-detail-note">Varyant sayısı: {product.variants.length}. Başlangıç fiyatı, mevcut fiyatı yayınlanmış varyantlar arasındaki en düşük tutardır. Seçtiğin varyantın güncel fiyatı ayrıca gösterilir. Satılabilir stok, her sepet işleminde sunucu tarafında kontrol edilir.</p></section></div>
  <ProductReviews apiBase={getPublicApiOrigin()} productId={product.id} /></main>;
}
