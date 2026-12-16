"use client";

import { useEffect, useState } from "react";
import { Settings2, X } from "lucide-react";

type Consent = { necessary:true; analytics:boolean; marketing:boolean; savedAt:string };
const STORAGE_KEY="atlasen-cookie-consent-v1";

export default function CookieConsent(){
 const [consent,setConsent]=useState<Consent|null>(null);
 const [open,setOpen]=useState(false);
 const [analytics,setAnalytics]=useState(false);
 const [marketing,setMarketing]=useState(false);
 useEffect(()=>{
  try{
   const raw=window.localStorage.getItem(STORAGE_KEY);
   if(raw){const parsed=JSON.parse(raw) as Consent;setConsent(parsed);setAnalytics(parsed.analytics);setMarketing(parsed.marketing);}
  }catch{window.localStorage.removeItem(STORAGE_KEY);}
 },[]);
 function save(a:boolean,m:boolean){
  const next:Consent={necessary:true,analytics:a,marketing:m,savedAt:new Date().toISOString()};
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setConsent(next);setOpen(false);
 }
 if(consent&&!open)return <button className="cookie-reopen" onClick={()=>setOpen(true)} aria-label="Open cookie preferences">COOKIE SETTINGS</button>;
 return <div className="cookie-layer" role="region" aria-label="Cookie preferences">
  {!consent&&!open?<section className="cookie-banner"><div className="cookie-copy"><p className="eyebrow">YOUR PRIVACY / ATLASEN</p><h2>Good experiences start with trust.</h2><p>We use essential cookies to keep the store working. With your permission, analytics and marketing cookies help us improve the experience. You can change your choice at any time.</p><a href="/privacy">Privacy & cookie information ↗</a></div><div className="cookie-actions"><button className="cookie-primary" onClick={()=>save(true,true)}>ACCEPT ALL</button><button className="cookie-secondary" onClick={()=>save(false,false)}>REJECT OPTIONAL</button><button className="cookie-text" onClick={()=>setOpen(true)}><Settings2 size={14}/> CUSTOMISE</button></div></section>:<section className="cookie-panel"><div className="cookie-panel-head"><div><p className="eyebrow">PRIVACY SETTINGS</p><h2>Choose your preferences.</h2></div><button className="icon-btn" onClick={()=>setOpen(false)} aria-label="Close preferences"><X/></button></div><p className="cookie-description">Necessary cookies are always active because they support core store functions. Optional categories remain off unless you enable them.</p><div className="cookie-choice"><div><b>Strictly necessary</b><span>Security, basket and essential site functions.</span></div><span className="always-on">ALWAYS ON</span></div><label className="cookie-choice"><div><b>Analytics cookies</b><span>Help us understand site usage and improve the store.</span></div><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)}/></label><label className="cookie-choice"><div><b>Marketing cookies</b><span>Help measure campaigns and personalise advertising.</span></div><input type="checkbox" checked={marketing} onChange={e=>setMarketing(e.target.checked)}/></label><div className="cookie-panel-actions"><button className="cookie-secondary" onClick={()=>save(false,false)}>REJECT OPTIONAL</button><button className="cookie-primary" onClick={()=>save(analytics,marketing)}>SAVE MY CHOICES</button></div></section>}
 </div>;
}
