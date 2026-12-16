import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Ruler, ScanLine } from "lucide-react";

const measures = [
  { number:"01", name:"Göğüs", detail:"Mezurayı göğsün en geniş noktasından, yere paralel ve sıkmadan geçir." },
  { number:"02", name:"Bel", detail:"Doğal bel hattını bul. Mezurayı nefesini tutmadan, vücuduna temas edecek şekilde ölç." },
  { number:"03", name:"Basen", detail:"Kalçanın en geniş çevresinden, mezurayı yere paralel tutarak ölç." },
  { number:"04", name:"Omuz", detail:"Bir omuz kemiğinin dış ucundan diğerine, sırt üzerinden ölç." },
  { number:"05", name:"İç bacak", detail:"Ağ kısmından paçanın bitmesini istediğin noktaya kadar ölç." }
];

const fitTypes = [
  { title:"RELAXED OVERSIZED", code:"HOODIE", copy:"Omuz ve gövdede kontrollü genişlik. Hacimli görünür ancak hareket alanı ve denge korunur." },
  { title:"BOXY RELAXED", code:"HEAVY TEE", copy:"Daha dengeli gövde genişliği, rahat kol ve klasik tişörte göre daha mimari bir oran." },
  { title:"RELAXED WIDE-LEG", code:"TROUSER", copy:"Kalça ve bacak boyunca rahat hareket alanı; paçada kontrollü geniş silüet." }
];

export const metadata: Metadata = { title: "Beden ve Kalıp Rehberi", description: "ATLASEN ölçü alma yöntemi, kalıp dili ve beden geliştirme yaklaşımı." };

export default function SizeGuidePage() {
  return (
    <main className="fit-guide-page">
      <div className="fit-guide-top">
        <Link href="/">ATLASEN®</Link>
        <span>FORM FOLLOWS ATTITUDE.</span>
      </div>
      <section className="fit-guide-hero">
        <div className="fit-guide-hero-copy">
          <div className="fit-guide-breadcrumb"><Link href="/">ATLASEN</Link><span>/</span><span>FIT & SIZE</span></div>
          <p className="eyebrow">A BETTER FIT STARTS WITH UNDERSTANDING</p>
          <h1>Fit is a<br /><em>feeling.</em></h1>
          <p>İyi kalıp yalnızca bedene oturmaz; hareketle, oranla ve kişisel tarzla birlikte çalışır.</p>
        </div>
        <div className="fit-guide-hero-mark"><Ruler size={36} strokeWidth={1} /><span>ATELIER / 001</span></div>
      </section>

      <section className="fit-guide-content">
        <div className="fit-guide-notice">
          <span className="fit-notice-mark"><ScanLine size={18} /></span>
          <div>
            <strong>Ölçü tablosu numune onayından sonra yayınlanacak.</strong>
            <p>ATLASEN Collection 001 şu anda tasarım geliştirme aşamasında. Kesin beden ölçüleri, kalıp ve üretim numuneleri test edilmeden paylaşılmayacak.</p>
          </div>
        </div>

        <div className="fit-guide-section-head">
          <p className="eyebrow">01 / TAKE YOUR MEASUREMENTS</p>
          <h2>Kendi ölçünü<br /><em>tanı.</em></h2>
          <p>Yumuşak bir mezura kullan. Mezurayı vücuduna paralel tut; çok sıkma veya boşluk bırakma. Ölçümü ince kıyafet üzerinden almak daha tutarlı sonuç verir.</p>
        </div>

        <div className="fit-measure-list">
          {measures.map((item) => (
            <article className="fit-measure-row" key={item.number}>
              <span>{item.number}</span>
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="fit-guide-section-head fit-guide-fit-head">
          <p className="eyebrow">02 / UNDERSTAND THE SILHOUETTE</p>
          <h2>Her formun<br /><em>bir karakteri var.</em></h2>
          <p>ATLASEN’de kalıp dili parçaya göre değişir. Aynı beden etiketi bütün ürünlerde aynı hissi vermek zorunda değildir.</p>
        </div>

        <div className="fit-type-grid">
          {fitTypes.map((item, index) => (
            <article className="fit-type-card" key={item.code}>
              <span>0{index+1} / {item.code}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>

        <div className="fit-guide-footnote">
          <span>ATLASEN / FIT DEVELOPMENT</span>
          <p>Numuneler onaylandığında her ürün için ayrı ölçü tablosu, tolerans aralığı, model ölçüleri ve beden önerisi yayınlanacak. Bu süreç tamamlanmadan beden seçimine ilişkin kesin vaat verilmez.</p>
        </div>

        <div className="fit-guide-bottom-cta">
          <Link href="/collection"><ArrowLeft size={15} /> KOLEKSİYONA DÖN</Link>
          <Link href="/collection">DESIGN STUDIES <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </main>
  );
}
