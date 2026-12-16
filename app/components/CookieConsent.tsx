"use client";
import {useEffect,useState} from "react";
import {Settings2,X} from "lucide-react";
type Consent={necessary:true;analytics:boolean;marketing:boolean;savedAt:string};
const STORAGE_KEY="atlasen-cookie-consent-v1";
export default function CookieConsent(){
 const [consent,setConsent]=useState<Consent|null>(null);const [open,setOpen]=useState(false);const [analytics,setAnalytics]=useState(false);const [marketing,setMarketing]=useState(false);
 useEffect(()=>{try{const raw=window.localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw) as Consent;setConsent(parsed);setAnalytics(parsed.analytics);setMarketing(parsed.marketing);}}catch{window.localStorage.removeItem(STORAGE_KEY);}},[]);
 function save(allowAnalytics:boolean,allowMarketing:boolean){
  const next:Consent={necessary:true,analytics:allowAnalytics,marketing:allowMarketing,savedAt:new Date().toISOString()};
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setConsent(next);setOpen(false);window.dispatchEvent(new CustomEvent("atlasen:consent-updated",{detail:next}));
 }
 if(consent&&!open)return <button className="cookie-reopen" onClick={()=>setOpen(true)} aria-label="Çerez tercihlerini aç">ÇEREZ AYARLARI</button>;
 return <div className="cookie-layer" role="region" aria-label="Çerez tercihleri">
  {!consent&&!open?(
   <section className="cookie-banner"><div className="cookie-copy"><p className="eyebrow">GİZLİLİK / ATLASEN</p><h2>İyi deneyim güvenle başlar.</h2><p>Mağazanın çalışması için gerekli teknolojiler her zaman aktiftir. İzninle analitik ve pazarlama araçlarını da kullanabiliriz. Tercihini dilediğin zaman değiştirebilirsin.</p><a href="/privacy">Gizlilik ve çerez bilgileri ↗</a></div><div className="cookie-actions"><button className="cookie-primary" onClick={()=>save(true,true)}>TÜMÜNÜ KABUL ET</button><button className="cookie-secondary" onClick={()=>save(false,false)}>İSTEĞE BAĞLI OLANLARI REDDET</button><button className="cookie-text" onClick={()=>setOpen(true)}><Settings2 size={14}/> TERCİHLERİ DÜZENLE</button></div></section>
  ):(
   <section className="cookie-panel"><div className="cookie-panel-head"><div><p className="eyebrow">GİZLİLİK AYARLARI</p><h2>Tercihini belirle.</h2></div><button className="icon-btn" onClick={()=>setOpen(false)} aria-label="Tercihleri kapat"><X/></button></div><p className="cookie-description">Gerekli teknolojiler güvenlik ve temel site işlevleri için her zaman açıktır. Analitik ve pazarlama tercihleri varsayılan olarak kapalıdır.</p>
    <div className="cookie-choice"><div><b>Kesinlikle gerekli</b><span>Güvenlik ve temel site işlevleri.</span></div><span className="always-on">HER ZAMAN AÇIK</span></div>
    <label className="cookie-choice"><div><b>Analitik</b><span>Mağazayı nasıl kullandığını anlamamıza yardımcı olur.</span></div><input type="checkbox" checked={analytics} onChange={(event)=>setAnalytics(event.target.checked)}/></label>
    <label className="cookie-choice"><div><b>Pazarlama</b><span>Kampanya ölçümü ve pazarlama teknolojileri.</span></div><input type="checkbox" checked={marketing} onChange={(event)=>setMarketing(event.target.checked)}/></label>
    <div className="cookie-panel-actions"><button className="cookie-secondary" onClick={()=>save(false,false)}>İSTEĞE BAĞLI OLANLARI REDDET</button><button className="cookie-primary" onClick={()=>save(analytics,marketing)}>TERCİHLERİMİ KAYDET</button></div>
   </section>
  )}
 </div>;
}
