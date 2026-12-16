import Link from "next/link";

export const metadata = {
  title: "Journal — Notes from the House | ATLASEN",
  description: "ATLASEN tasarım yaklaşımı, konstrüksiyon ve Collection 001 geliştirme notları."
};

const notes = [
  { number: "01", title: "The Anatomy of a Garment", tag: "CONSTRUCTION", body: "Bir dikiş çizgisi yalnızca yüzeyi bölmez. Hareketi, hacmi ve parçanın vücutla ilişkisini de etkiler. ATLASEN anatomik yaklaşımı, görsel karakter ile giyilebilir rahatlık arasında bağ kurmayı hedefler." },
  { number: "02", title: "Quiet from a Distance", tag: "VISUAL LANGUAGE", body: "İlk bakışta sakin kalan silüet; yakından görülen astar, nakış, metal donanım ve bitiş detaylarıyla açılır. Amaç, her yüzeye daha fazla unsur eklemek değil, doğru ayrıntıyı doğru yerde kullanmaktır." },
  { number: "03", title: "From Target to Sample", tag: "PRODUCT DEVELOPMENT", body: "Gramaj aralıkları, kalıp yönleri ve malzeme hedefleri tasarım girdileridir. Gerçek ürün standardı, tedarikçi numunesi, ölçüm, yıkama, dayanım ve giyme testlerinden sonra belirlenir." }
];

export default function JournalPage() {
  return (
    <main className="editorial-page">
      <header className="site-header"><Link className="brand" href="/">ATLASEN<span>®</span></Link><nav className="main-nav"><Link href="/#shop">MAĞAZA</Link><Link href="/collection-001">COLLECTION 001</Link><Link href="/size-guide">BEDEN REHBERİ</Link></nav><Link className="header-link" href="/#early-access">PRIVATE ACCESS ↗</Link></header>
      <section className="editorial-heading"><p className="eyebrow">NOTES FROM THE HOUSE / 001</p><h1>THE<br /><em>JOURNAL.</em></h1><p>Formun, malzemenin ve fikrin nasıl geliştiğine dair notlar. İlk koleksiyondan başlayarak.</p><span>DESIGN / CULTURE / CRAFT</span></section>
      <section className="journal-list">{notes.map((note) => <article className="journal-entry" key={note.number}><span className="journal-no">{note.number}</span><div><p className="eyebrow">{note.tag}</p><h2>{note.title}</h2><p>{note.body}</p></div><span className="journal-symbol">↗</span></article>)}</section>
      <section className="collection-statement"><p className="eyebrow">A WORK IN PROGRESS</p><h2>Build with intention.<br /><em>Release with honesty.</em></h2><Link className="solid-button" href="/collection-001">COLLECTION 001’I KEŞFET ↗</Link></section>
      <footer className="site-footer"><div className="footer-top"><Link className="brand footer-brand" href="/">ATLASEN<span>®</span></Link><div className="footer-column"><b>KEŞFET</b><Link href="/#shop">Mağaza</Link><Link href="/size-guide">Beden rehberi</Link></div><div className="footer-column"><b>THE HOUSE</b><Link href="/#the-house">Marka yaklaşımı</Link><Link href="/privacy">Gizlilik</Link></div></div><div className="footer-bottom"><span>© 2026 ATLASEN</span><span>FORM FOLLOWS ATTITUDE.</span></div></footer>
    </main>
  );
}
