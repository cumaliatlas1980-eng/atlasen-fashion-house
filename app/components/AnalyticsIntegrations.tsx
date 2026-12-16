"use client";
import {useEffect} from "react";
import Script from "next/script";
type PostHogClient={init:(token:string,config:Record<string,unknown>)=>void;opt_in_capturing:()=>void;opt_out_capturing:()=>void;capture:(event:string,properties?:Record<string,unknown>)=>void;__loaded?:boolean;__SV?:number};
declare global{interface Window{posthog?:PostHogClient;_hsp?:unknown[];}}
const CONSENT_KEY="atlasen-cookie-consent-v1";
function readConsent():{analytics:boolean;marketing:boolean}{
 try{const value=window.localStorage.getItem(CONSENT_KEY);if(!value)return{analytics:false,marketing:false};const parsed=JSON.parse(value) as{analytics?:boolean;marketing?:boolean};return{analytics:parsed.analytics===true,marketing:parsed.marketing===true};}
 catch{return{analytics:false,marketing:false};}
}
export default function AnalyticsIntegrations(){
 const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()??"";
 const host=process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()||"https://eu.i.posthog.com";
 const portalId=process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID?.trim()??"";
 useEffect(()=>{
  const syncConsent=()=>{
   const consent=readConsent();
   if(token){if(consent.analytics)window.posthog?.opt_in_capturing();else window.posthog?.opt_out_capturing();}
   if(consent.marketing&&portalId){
    if(!document.getElementById("hs-script-loader")){const s=document.createElement("script");s.id="hs-script-loader";s.src="https://js-eu1.hs-scripts.com/"+encodeURIComponent(portalId)+".js";s.async=true;s.defer=true;document.body.appendChild(s);}
   }else{window._hsp=window._hsp||[];window._hsp.push(["revokeConsent"]);document.getElementById("hs-script-loader")?.remove();}
  };
  const onTrackedClick=(event:MouseEvent)=>{
   const target=event.target;if(!(target instanceof Element))return;
   const el=target.closest<HTMLElement>("[data-ph-event]");const eventName=el?.dataset.phEvent;if(!eventName)return;
   const properties:Record<string,unknown>={};if(el.dataset.productSlug)properties.product_slug=el.dataset.productSlug;if(el.dataset.source)properties.source=el.dataset.source;
   window.posthog?.capture(eventName,properties);
  };
  const onNewsletter=()=>window.posthog?.capture("newsletter_signup_submitted",{source:"collection_001"});
  window.addEventListener("atlasen:consent-updated",syncConsent);window.addEventListener("atlasen:posthog-ready",syncConsent);window.addEventListener("storage",syncConsent);window.addEventListener("atlasen:newsletter-submitted",onNewsletter);document.addEventListener("click",onTrackedClick,true);syncConsent();
  return()=>{window.removeEventListener("atlasen:consent-updated",syncConsent);window.removeEventListener("atlasen:posthog-ready",syncConsent);window.removeEventListener("storage",syncConsent);window.removeEventListener("atlasen:newsletter-submitted",onNewsletter);document.removeEventListener("click",onTrackedClick,true);};
 },[token,portalId]);
 if(!token)return null;
 const bootstrap='!function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+" (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags reset resetGroups get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);window.posthog.init(__TOKEN__,{api_host:__HOST__,defaults:"2026-08-30",opt_out_capturing_by_default:true,opt_out_capturing_persistence_type:"localStorage",capture_pageview:"history_change",capture_pageleave:true,autocapture:true,capture_performance:{web_vitals:true}});window.dispatchEvent(new Event("atlasen:posthog-ready"));'
 .replace("__TOKEN__",JSON.stringify(token)).replace("__HOST__",JSON.stringify(host));
 return <Script id="atlasen-posthog" strategy="afterInteractive" onReady={()=>{window.dispatchEvent(new Event("atlasen:posthog-ready"));}}>{bootstrap}</Script>;
}
