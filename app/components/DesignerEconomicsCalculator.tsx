"use client";
import { useMemo, useState } from "react";
const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 });
export default function DesignerEconomicsCalculator() {
  const [retail,setRetail]=useState("1000"),[production,setProduction]=useState("500"),[shipping,setShipping]=useState("200"),[houseRate,setHouseRate]=useState("10"),[operationsRate,setOperationsRate]=useState("5");
  const result=useMemo(()=>{
    const r=Math.max(0,Number(retail)||0),p=Math.max(0,Number(production)||0),s=Math.max(0,Number(shipping)||0);
    const h=Math.min(100,Math.max(0,Number(houseRate)||0)),o=Math.min(100,Math.max(0,Number(operationsRate)||0));
    const house=r*h/100,operations=r*o/100,total=p+s+house+operations;
    return{house,operations,total,designer:r-total};
  },[retail,production,shipping,houseRate,operationsRate]);
  return <section className="designer-calculator" aria-labelledby="designer-calculator-title">
    <div className="designer-calc-head"><div><p className="designer-eyebrow">TRANSPARENT ECONOMICS / EXAMPLE</p><h2 id="designer-calculator-title">Bir tasarımın<br/><em>kazanç hesabı.</em></h2></div><span>TRY / ILLUSTRATIVE ONLY</span></div>
    <p className="designer-calc-intro">Bu araç örnek varsayımlarla çalışır. Henüz ATLASEN’in onaylanmış üretim, kargo veya komisyon tarifesi değildir. Gerçek teklif, üretim ve tedarik maliyetleri doğrulandıktan sonra hazırlanır.</p>
    <div className="designer-calc-grid">
      <label>Önerilen satış fiyatı (₺)<input type="number" min="0" value={retail} onChange={e=>setRetail(e.target.value)}/></label>
      <label>Tahmini üretim maliyeti (₺)<input type="number" min="0" value={production} onChange={e=>setProduction(e.target.value)}/></label>
      <label>Kargo varsayımı (₺)<input type="number" min="0" value={shipping} onChange={e=>setShipping(e.target.value)}/></label>
      <label>ATLASEN payı (%)<input type="number" min="0" max="100" value={houseRate} onChange={e=>setHouseRate(e.target.value)}/></label>
      <label>Operasyon payı (%)<input type="number" min="0" max="100" value={operationsRate} onChange={e=>setOperationsRate(e.target.value)}/></label>
    </div>
    <div className="designer-calc-result">
      <div><span>ATLASEN PAYI</span><b>{money.format(result.house)}</b></div>
      <div><span>OPERASYON</span><b>{money.format(result.operations)}</b></div>
      <div><span>TOPLAM ÖRNEK MALİYET</span><b>{money.format(result.total)}</b></div>
      <div className={result.designer>=0?"designer-earnings-positive":"designer-earnings-negative"}><span>TASARIMCIYA KALAN (ÖRNEK)</span><b>{money.format(result.designer)}</b></div>
    </div>
    <p className="designer-calc-footnote">Vergi, ödeme kuruluşu komisyonu, indirim, iade/iptal, ek ambalaj ve diğer giderler bu örneğe dahil değildir. Nihai kazanç sözleşme ve kesin maliyet tablosuyla belirlenir.</p>
  </section>;
}
