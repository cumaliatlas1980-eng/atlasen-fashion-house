import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {getProduct,products} from "../../lib/products";
type PageProps={params:Promise<{slug:string}>};
export function generateStaticParams(){return products.map((product)=>({slug:product.slug}));}
export async function generateMetadata({params}:PageProps):Promise<Metadata>{const {slug}=await params;const product=getProduct(slug);if(!product)return{title:"Product not found | ATLASEN"};return{title:product.name+" — ATLASEN",description:product.summary};}
export default async function ProductDetailPage({params}:PageProps){
 const {slug}=await params;const product=getProduct(slug);if(!product)notFound();
 return <main className="detail-page">
  <header className="site-header"><Link className="brand" href="/">ATLASEN<span>®</span></Link><nav className="main-nav"><Link href="/collection-001">COLLECTION 001</Link><Link href="/journal">JOURNAL</Link><Link href="/size-guide">SIZE GUIDE</Link></nav><Link className="header-link" href="/#early-access">PRIVATE ACCESS ↗</Link></header>
  <div className="breadcrumb"><Link href="/">HOME</Link><span>/</span><Link href="/collection-001">COLLECTION 001</Link><span>/</span><span>{product.code}</span></div>
  <section className="detail-hero"><div className="detail-image" style={{backgroundImage:"url("+product.image+")"}}><span className="concept-pill">AI DESIGN CONCEPT / NOT A PRODUCTION PHOTO</span></div>
   <div className="detail-copy"><p className="eyebrow">{product.code} / {product.category}</p><h1>{product.name}</h1><p className="detail-summary">{product.summary}</p><div className="status-line"><span className="status-dot"/> DESIGN DEVELOPMENT / NOT FOR SALE</div><p>{product.story}</p><div className="detail-actions"><Link className="solid-button" href="/#early-access">ÖN LANSMAN HABER VER <span>↗</span></Link><Link className="text-link" href="/size-guide">BEDEN GELİŞTİRME NOTU <span>↗</span></Link></div><p className="detail-disclaimer">Bu tasarım henüz konsept aşamasındadır. Nihai kumaş, ölçü, fiyat, stok ve üretim tarihi fiziksel numune ve tedarik doğrulamasından sonra açıklanacaktır.</p></div>
  </section>
  <section className="detail-specs"><div className="specs-heading"><p className="eyebrow">DESIGN & DEVELOPMENT</p><h2>Geliştirme<br/><em>dosyası.</em></h2></div><div className="specs-content"><div className="spec-row"><span>FIT DIRECTION</span><p>{product.fitTarget}</p></div><div className="spec-row"><span>MATERIAL DIRECTION</span><p>{product.materialTarget}</p></div>{product.targetWeight&&<div className="spec-row"><span>WEIGHT TARGET</span><p>{product.targetWeight}. Bu değer nihai numune sonucu değildir.</p></div>}<div className="spec-row"><span>DETAILS</span><ul>{product.details.map((detail)=><li key={detail}>{detail}</li>)}</ul></div><div className="spec-row"><span>VALIDATION</span><p>{product.developmentNote}</p></div></div></section>
  <section className="detail-back"><Link className="text-link" href="/collection-001">← COLLECTION 001'A DÖN</Link><Link className="text-link" href="/#early-access">PRIVATE ACCESS ↗</Link></section>
  <footer className="site-footer"><div className="footer-top"><Link className="brand footer-brand" href="/">ATLASEN<span>®</span></Link><div className="footer-column"><b>EXPLORE</b><Link href="/collection-001">Collection 001</Link><Link href="/journal">Journal</Link></div><div className="footer-column"><b>INFORMATION</b><Link href="/size-guide">Size guide</Link><Link href="/privacy">Privacy</Link></div></div><div className="footer-bottom"><span>© 2026 ATLASEN</span><span>FORM FOLLOWS ATTITUDE.</span></div></footer>
 </main>;
}
