"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep the diagnostic detail out of the customer-facing page.
    if (process.env.NODE_ENV === "development") {
      console.error(error);
    }
  }, [error]);

  return (
    <main className="system-page">
      <div className="system-page-top">
        <Link className="system-wordmark" href="/">ATLASEN<span>®</span></Link>
        <span>FORM FOLLOWS ATTITUDE.</span>
      </div>
      <section className="system-page-content">
        <p className="eyebrow">ATLASEN / SYSTEM NOTICE</p>
        <p className="system-code">A<span>.</span></p>
        <h1>Ufak bir ara.<br /><em>Devam edebiliriz.</em></h1>
        <p className="system-description">Sayfa yüklenirken beklenmeyen bir sorun oluştu. Tekrar deneyebilir veya ana sayfaya dönebilirsin.</p>
        <button className="button system-primary-button" type="button" onClick={() => reset()}>YENİDEN DENE <RefreshCw size={15} /></button>
        <Link className="system-back-link" href="/">ANA SAYFAYA DÖN <ArrowUpRight size={14} /></Link>
      </section>
      <div className="system-page-bottom"><span>ATLASEN — ISTANBUL / WORLDWIDE</span><span>DESIGNED WITH INTENTION.</span></div>
    </main>
  );
}
