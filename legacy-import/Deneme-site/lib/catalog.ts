export type CollectionCategory = "women" | "men" | "unisex" | "accessories" | "lifestyle";

export type ProductConcept = {
  slug: string;
  code: string;
  name: string;
  category: CollectionCategory;
  categoryLabel: string;
  tag: string;
  image: string;
  imageAlt: string;
  summary: string;
  story: string;
  materialTarget: string;
  fitTarget: string;
  signatureDetails: string[];
  stage: string;
  targetWeight?: string;
};

export const productConcepts: ProductConcept[] = [
  {
    slug: "anatomical-heart-zip-hoodie",
    code: "AT-001-U",
    name: "Anatomical Heart Zip Hoodie",
    category: "unisex",
    categoryLabel: "UNISEX",
    tag: "SIGNATURE STUDY",
    image: "https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg",
    imageAlt: "ATLASEN siyah fermuarlı hoodie, bordo kapüşon astarı ve anatomik kalp nakışı tasarım konsepti",
    summary: "Dışarıdan yalın. Yakından duygusal, katmanlı ve karakterli.",
    story: "ANATOMICAL HEART / THE ART OF CONTRAST koleksiyonunun imza parçası. Anatomik kalp iç dünyayı, yıldızlar yönü ve hayalleri temsil eder. Grafik anlatı, giyilebilir bir silüetin içinde ölçülü biçimde konumlanır.",
    materialTarget: "Ağır gramajlı pamuk fleece; hedef aralık 350–420 GSM. Nihai kompozisyon ve gramaj numune sonrası doğrulanacak.",
    fitTarget: "Relaxed oversized; yüksek yaka ve çift katmanlı kapüşon yapısı.",
    signatureDetails: [
      "Çift katmanlı yüksek yaka-kapüşon konstrüksiyonu",
      "İki yönlü metal fermuar ve özel fermuar ucu hedefi",
      "Bordo iç detay ve özel iç marka etiketi",
      "Yüksek yoğunluklu anatomik kalp nakışı ve mikro yıldızlar",
      "Hareketi destekleyen ergonomik panel dikişleri"
    ],
    stage: "Tasarım konsepti — numune ve üretim doğrulaması bekliyor",
    targetWeight: "350–420 GSM hedefi"
  },
  {
    slug: "star-map-heavy-tee",
    code: "AT-002-U",
    name: "Star Map Heavy Tee",
    category: "unisex",
    categoryLabel: "UNISEX",
    tag: "ASTRAL STUDY",
    image: "/tee-concept.svg",
    imageAlt: "ATLASEN Star Map Heavy Tee için siyah tişört silüeti, yıldız haritası ve gümüş mikro semboller içeren özgün tasarım illüstrasyonu",
    summary: "Yıldız haritası, sessiz bir grafik diline dönüşüyor.",
    story: "İlk koleksiyonun grafik parçası. Yıldızlar yönü ve hayalleri, aralarındaki ince çizgiler kişisel yolu temsil eder. Grafik yerleşim büyük ve gürültülü olmak yerine, yakından fark edilen dengeli bir kompozisyon olarak tasarlanır.",
    materialTarget: "Ağır pamuk jersey; yaklaşık 230 GSM tasarım hedefi. Elyaf kompozisyonu ve gramaj kumaş numunesiyle doğrulanacak.",
    fitTarget: "Boxy-relaxed; dengeli gövde genişliği, rahat kol ve temiz yaka oranı.",
    signatureDetails: [
      "Özgün yıldız haritası ve mikro sembol kompozisyonu",
      "Mat gümüş tonlu ince nakış veya yüksek kaliteli baskı hedefi",
      "Temiz ribana yaka ve güçlendirilmiş omuz dikişi",
      "Özel iç marka etiketi ve hikâye etiketi",
      "Yıkama sonrası çekme ve baskı/nakış dayanım testleri"
    ],
    stage: "Tasarım konsepti — grafik, kumaş ve numune doğrulaması bekliyor",
    targetWeight: "Yaklaşık 230 GSM hedefi"
  },
  {
    slug: "architectural-panel-trouser",
    code: "AT-003-U",
    name: "Architectural Panel Trouser",
    category: "unisex",
    categoryLabel: "UNISEX",
    tag: "MOVEMENT STUDY",
    image: "https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg",
    imageAlt: "ATLASEN unisex görünüm çalışmasında zeytin overshirt ile kombinlenmiş koyu geniş paça pantolon",
    summary: "Hareket için tasarlanan rahat geniş paça ve mimari panel dili.",
    story: "Günlük kullanım, rahat hareket ve belirgin form arasındaki dengeyi araştıran unisex alt grup. Panel dikişleri yalnızca görsel bir çizgi değil; kalıp ve hareket konforuyla birlikte ele alınacak.",
    materialTarget: "Ağır dokulu kumaş; hedef aralık 300–380 GSM. Elyaf ve apre seçimi kullanım testlerine göre netleşecek.",
    fitTarget: "Relaxed wide-leg; bel, kalça ve paça oranları beden grading testleriyle belirlenecek.",
    signatureDetails: [
      "Ergonomik panel dikişleri",
      "Günlük hareket için rahat kalıp",
      "Dengeli geniş paça ve temiz bitiş",
      "Dayanıklı dikiş ve yıkama testleri"
    ],
    stage: "Tasarım hedefi — kalıp ve kumaş numunesi bekliyor",
    targetWeight: "300–380 GSM hedefi"
  },
  {
    slug: "sculpted-tailoring-blazer",
    code: "AT-004-W",
    name: "Sculpted Tailoring Blazer",
    category: "women",
    categoryLabel: "WOMENSWEAR",
    tag: "CONTEMPORARY CLASSIC",
    image: "https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg",
    imageAlt: "ATLASEN kadın giyim için espresso kahverengi oversize blazer ve taş rengi pantolon tasarım görünümü",
    summary: "Terzilikten gelen netlik, modern rahatlıkla yeniden yorumlanıyor.",
    story: "ATLASEN kadın koleksiyonu için geliştirilen görünüm çalışması. Espresso tonlu üst katman, taş rengi alt parçayla dengelenir; klasik ceket dili daha rahat oranlar ve mimari dikiş çizgileriyle ele alınır.",
    materialTarget: "Kumaş kompozisyonu, yüzey karakteri ve astar seçimi tedarikçi numuneleriyle belirlenecek.",
    fitTarget: "Rahat omuz, dengeli oversized oran ve vücuda baskı yapmayan yapı.",
    signatureDetails: [
      "Mimari dikiş çizgileri ve temiz iç bitiş",
      "Dengeli omuz ve kol oranları",
      "Konforlu hareket alanı",
      "ATLASEN özel iç etiket ve bakım etiketi sistemi"
    ],
    stage: "Görünüm konsepti — kalıp ve ürün teknik föyü geliştirilecek"
  }
];

export function getProductConcept(slug: string) {
  return productConcepts.find((product) => product.slug === slug);
}
