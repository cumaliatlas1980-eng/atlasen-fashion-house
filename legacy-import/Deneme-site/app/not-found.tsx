"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="system-page">
      <div className="system-page-top">
        <Link className="system-wordmark" href="/">ATLASEN<span>®</span></Link>
        <span>FORM FOLLOWS ATTITUDE.</span>
      </div>
      <section className="system-page-content">
        <p className="eyebrow">ATLASEN / 404 — NOT FOUND</p>
        <p className="system-code">04<span>04</span></p>
        <h1>Bu sayfa<br /><em>başka bir yöne gitti.</em></h1>
        <p className="system-description">Aradığın bağlantı taşınmış, kaldırılmış veya hiç var olmamış olabilir. ATLASEN koleksiyonuna geri dön.</p>
        <Link className="button system-primary-button" href="/collection">KOLEKSİYONU KEŞFET <ArrowUpRight size={16} /></Link>
        <Link className="system-back-link" href="/"><ArrowLeft size={14} /> ANA SAYFAYA DÖN</Link>
      </section>
      <div className="system-page-bottom"><span>ATLASEN — ISTANBUL / WORLDWIDE</span><span>DESIGNED WITH INTENTION.</span></div>
    </main>
  );
}
