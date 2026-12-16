export default function Loading() {
  return (
    <main className="system-page system-loading" aria-busy="true" aria-live="polite">
      <div className="system-page-top">
        <span className="system-wordmark">ATLASEN<span>®</span></span>
        <span>FORM FOLLOWS ATTITUDE.</span>
      </div>
      <section className="system-loading-content">
        <span className="system-loading-mark">A.</span>
        <div className="system-loading-track"><span /></div>
        <p>THE HOUSE OF CREATION</p>
      </section>
      <div className="system-page-bottom"><span>ATLASEN — ISTANBUL / WORLDWIDE</span><span>PLEASE WAIT</span></div>
    </main>
  );
}
