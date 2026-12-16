"use client";
import {type FormEvent,useState} from "react";
type SignupState="idle"|"submitting"|"success"|"error";
export default function NewsletterSignup(){
 const [email,setEmail]=useState("");const [consent,setConsent]=useState(false);const [state,setState]=useState<SignupState>("idle");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!consent||state==="submitting")return;
  const publicKey=process.env.NEXT_PUBLIC_KLAVIYO_PUBLIC_KEY;const listId=process.env.NEXT_PUBLIC_KLAVIYO_PRELAUNCH_LIST_ID;
  if(!publicKey||!listId){setState("error");return;}
  const honeypot=event.currentTarget.elements.namedItem("company") as HTMLInputElement|null;if(honeypot?.value)return;
  setState("submitting");
  try{
   const response=await fetch("https://a.klaviyo.com/client/subscriptions?company_id="+encodeURIComponent(publicKey),{
    method:"POST",mode:"cors",headers:{accept:"application/vnd.api+json","content-type":"application/vnd.api+json",revision:"2026-10-15"},
    body:JSON.stringify({data:{type:"subscription",attributes:{custom_source:"ATLASEN website — Collection 001 pre-launch",profile:{data:{type:"profile",attributes:{email:email.trim()}}}},relationships:{list:{data:{type:"list",id:listId}}}}})
   });
   if(!response.ok)throw new Error("Subscription request failed");
   setState("success");setEmail("");setConsent(false);window.dispatchEvent(new CustomEvent("atlasen:newsletter-submitted"));
  }catch{setState("error");}
 }
 return <form className="newsletter-form" onSubmit={submit}>
  <label className="visually-hidden" htmlFor="atlasen-newsletter-email">E-posta adresin</label>
  <input id="atlasen-newsletter-email" type="email" autoComplete="email" placeholder="E-posta adresin" value={email} onChange={(event)=>setEmail(event.target.value)} required disabled={state==="submitting"}/>
  <input className="newsletter-honeypot" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
  <label className="newsletter-consent"><input type="checkbox" checked={consent} onChange={(event)=>setConsent(event.target.checked)} required disabled={state==="submitting"}/><span>ATLASEN koleksiyon ve marka duyurularını e-posta ile almak istiyorum. Aboneliğimi e-posta doğrulamasıyla tamamlayacağımı biliyorum.</span></label>
  <button type="submit" disabled={!consent||state==="submitting"}>{state==="submitting"?"GÖNDERİLİYOR…":"ÖN LANSMAN LİSTESİNE KATIL"}<span aria-hidden="true">↗</span></button>
  <p className="newsletter-feedback" aria-live="polite">{state==="success"&&"Kaydın alındı. Aboneliğini tamamlamak için e-postandaki çift onay bağlantısını kontrol et."}{state==="error"&&"Kayıt şu anda tamamlanamadı. E-posta adresini kontrol edip yeniden deneyebilirsin."}{state==="idle"&&"Duyurular yalnızca açık rızanla gönderilir. İstediğin zaman abonelikten çıkabilirsin."}{state==="submitting"&&"Klaviyo üzerinden abonelik isteğin işleniyor."}</p>
 </form>;
}
