"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ImagePlus, LoaderCircle, X, Trash2, UploadCloud } from "lucide-react";

type SubmitResponse={ok?:boolean;submissionCode?:string;message?:string;screeningStatus?:string;error?:string};
type UploadedAsset={objectKey:string;contentType:string;size:number};
const categories=[{value:"women",label:"Kadın giyim"},{value:"men",label:"Erkek giyim"},{value:"unisex",label:"Unisex"},{value:"accessories",label:"Aksesuar"},{value:"lifestyle",label:"Lifestyle"}];

export default function DesignerSubmissionPage(){
 const [designerName,setDesignerName]=useState("");
 const [email,setEmail]=useState("");
 const [phone,setPhone]=useState("");
 const [category,setCategory]=useState("unisex");
 const [title,setTitle]=useState("");
 const [description,setDescription]=useState("");
 const [references,setReferences]=useState("");
 const [files,setFiles]=useState<File[]>([]);
 const [proposedRetail,setProposedRetail]=useState("");
 const [rightsAccepted,setRightsAccepted]=useState(false);
 const [originalWorkConfirmed,setOriginalWorkConfirmed]=useState(false);
 const [website,setWebsite]=useState("");
 const [loading,setLoading]=useState(false);
 const [uploadStatus,setUploadStatus]=useState("");
 const [result,setResult]=useState<SubmitResponse|null>(null);

 function onFilesSelected(list:FileList|null){
  if(!list)return;
  const selected=Array.from(list);
  if(selected.length>5){setResult({error:"En fazla 5 görsel seçebilirsin."});return;}
  const allowed=new Set(["image/jpeg","image/png","image/webp"]);
  const invalid=selected.find(file=>!allowed.has(file.type)||file.size<1||file.size>3*1024*1024);
  if(invalid){setResult({error:"Yalnızca JPEG, PNG veya WebP dosyaları; her biri en fazla 3 MB."});return;}
  setResult(null);setFiles(selected);
 }

 async function uploadFile(file:File):Promise<UploadedAsset>{
  const data=new FormData();
  data.append("file",file,file.name);
  const response=await fetch("/api/design-submissions/upload",{method:"POST",body:data});
  const payload=await response.json() as {ok?:boolean;asset?:UploadedAsset;error?:string};
  if(!response.ok||!payload.asset)throw new Error(payload.error||"Bir görsel yüklenemedi.");
  return payload.asset;
 }

 async function submitForm(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(loading)return;
  setLoading(true);setResult(null);setUploadStatus("");
  try{
   const uploaded:UploadedAsset[]=[];
   for(let index=0;index<files.length;index++){
    setUploadStatus("Özel alana görseller yükleniyor ("+(index+1)+"/"+files.length+")");
    uploaded.push(await uploadFile(files[index]));
   }
   setUploadStatus("AI metin ön elemesi ve başvuru kaydı hazırlanıyor");
   const referenceList=references.split(/\r?\n/).map(item=>item.trim()).filter(Boolean);
   const response=await fetch("/api/design-submissions",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({designerName,email,phone,category,title,description,references:referenceList,uploads:uploaded.map(item=>item.objectKey),proposedRetailTry:proposedRetail,rightsAccepted,originalWorkConfirmed,website})
   });
   const payload=await response.json() as SubmitResponse;
   if(!response.ok)throw new Error(payload.error||"Başvuru kaydedilemedi.");
   setResult(payload);setDesignerName("");setEmail("");setPhone("");setTitle("");setDescription("");setReferences("");setFiles([]);setProposedRetail("");setRightsAccepted(false);setOriginalWorkConfirmed(false);
  }catch(error){
   setResult({error:error instanceof Error?error.message:"Beklenmeyen bir hata oluştu."});
  }finally{setLoading(false);setUploadStatus("");}
 }

 return <main className="designer-page designer-submit-page">
  <header className="store-header designer-header">
   <Link className="store-brand" href="/">ATLASEN<span>®</span><small>FASHION HOUSE</small></Link>
   <nav className="store-nav designer-nav"><Link href="/">MAĞAZA</Link><Link href="/designers">DESIGNER STUDIO</Link><Link href="/collection-001">COLLECTION 001</Link></nav>
   <span className="designer-header-mark">SUBMISSION / 001</span>
  </header>
  <div className="designer-form-shell">
   <Link className="designer-back-link" href="/designers"><ArrowLeft size={15}/> DESIGNER STUDIO’YA DÖN</Link>
   <div className="designer-form-intro">
    <p className="designer-eyebrow">ATLASEN / DESIGNER SUBMISSION</p>
    <h1>Tasarımını<br/><em>paylaş.</em></h1>
    <p>Başvurunu açık ve ayrıntılı şekilde anlat. Tasarım görsellerini doğrudan özel depoya yükle; istersen ek HTTPS referansları da paylaş.</p>
    <div className="designer-form-note"><ImagePlus size={17}/><span>En fazla 5 JPEG, PNG veya WebP dosyası. Her biri en fazla 3 MB. Görseller özel depoda tutulur ve herkese açık gösterilmez.</span></div>
   </div>
   {result?.ok?(
    <section className="designer-success" role="status">
     <CheckCircle2 size={30}/><p className="designer-eyebrow">SUBMISSION RECEIVED</p><h2>Başvurun kaydedildi.</h2>
     <p>Takip kodun:</p><strong>{result.submissionCode}</strong><p>{result.message}</p>
     <Link href="/designers" className="designer-primary">DESIGNER STUDIO’YA DÖN <ArrowUpRight size={15}/></Link>
    </section>
   ):(
    <form className="designer-submission-form" onSubmit={submitForm}>
     <div className="designer-form-section-title"><span>01</span><div><b>İLETİŞİM</b><small>Başvurunla ilgili sana ulaşabilmemiz için.</small></div></div>
     <div className="designer-input-grid">
      <label>İsim / Tasarımcı adı <span>İsteğe bağlı</span><input value={designerName} onChange={e=>setDesignerName(e.target.value)} maxLength={100} placeholder="Adın veya kullanmak istediğin isim"/></label>
      <label>E-posta adresi <span>Zorunlu</span><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={320} placeholder="ornek@gmail.com"/></label>
      <label>Telefon <span>İsteğe bağlı</span><input type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} maxLength={32} placeholder="+90 ..."/></label>
      <label>Tasarım kategorisi <span>Zorunlu</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
     </div>
     <div className="designer-form-section-title"><span>02</span><div><b>TASARIM DOSYASI</b><small>Fikrini, amacını ve teknik ayrıntıları anlat.</small></div></div>
     <div className="designer-input-grid designer-input-single">
      <label>Tasarım adı <span>Zorunlu</span><input required minLength={5} maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Örn. Anatomical Panel Overshirt"/></label>
      <label>Tasarım açıklaması <span>Zorunlu / en az 80 karakter</span><textarea required minLength={80} maxLength={5000} rows={7} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Tasarımın fikri, hedef kullanıcı, kullanım alanı, malzeme önerisi, kalıp, dikiş, grafik/aksesuar detayları ve farklılaştırıcı yönlerini anlat."/></label>
      <label>Görsel dosyaları <span>En fazla 5 dosya / her biri 3 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>onFilesSelected(e.target.files)}/></label>
      {files.length>0&&<div className="designer-file-list">{files.map((file,index)=><div key={file.name+"-"+index}><span>{file.name} · {(file.size/1024/1024).toFixed(2)} MB</span><button type="button" onClick={()=>setFiles(current=>current.filter((_,i)=>i!==index))} aria-label="Dosyayı kaldır"><Trash2 size={14}/></button></div>)}</div>}
      <label>Ek görsel referans bağlantıları <span>İsteğe bağlı / HTTPS / her satıra bir bağlantı</span><textarea rows={3} value={references} onChange={e=>setReferences(e.target.value)} placeholder={"https://.../tasarim-detay.jpg"}/></label>
      <label>Önerdiğin satış fiyatı (₺) <span>İsteğe bağlı / teklif değildir</span><input type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={proposedRetail} onChange={e=>setProposedRetail(e.target.value)} placeholder="Örn. 1000"/></label>
     </div>
     <div className="designer-form-section-title"><span>03</span><div><b>ORİJİNALLİK VE DEĞERLENDİRME İZNİ</b><small>Hak sahipliğini üretimden önce yazılı sözleşmeyle netleştireceğiz.</small></div></div>
     <label className="designer-check"><input type="checkbox" required checked={originalWorkConfirmed} onChange={e=>setOriginalWorkConfirmed(e.target.checked)}/><span>Gönderdiğim tasarımın bana ait olduğunu veya sunmak için gerekli hak ve izinlere sahip olduğumu; üçüncü kişilerin fikrî mülkiyet haklarını ihlal etmediğini beyan ederim.</span></label>
     <label className="designer-check"><input type="checkbox" required checked={rightsAccepted} onChange={e=>setRightsAccepted(e.target.checked)}/><span>ATLASEN’in tasarımımı yalnızca başvuruyu değerlendirmek, iletişim kurmak ve üretim potansiyelini incelemek amacıyla kullanmasına sınırlı değerlendirme izni veriyorum. Başlık/açıklama metnim AI destekli ön elemeden geçebilir; nihai karar insan incelemesine aittir. Bu başvuru tek başına mülkiyet devri veya üretim sözleşmesi değildir.</span></label>
     <label className="designer-honeypot" aria-hidden="true">Şirket sitesi<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label>
     <div className="designer-submit-footer">
      <p>AI ön elemesi başlık/açıklama metninin yeterliliği, spam belirtileri ve moda ürünüyle ilgisini değerlendirir. Görsel dosyalarının pikselleri bu aşamada AI tarafından analiz edilmez; nihai karar ATLASEN insan incelemesindedir.</p>
      {uploadStatus&&<p className="designer-upload-status"><LoaderCircle className="designer-spin" size={14}/>{uploadStatus}</p>}
      <button className="designer-primary" type="submit" disabled={loading}>{loading?<><LoaderCircle className="designer-spin" size={16}/> GÖNDERİLİYOR</>:<>BAŞVURUYU GÖNDER <UploadCloud size={15}/></>}</button>
      {result?.error&&<p className="designer-form-error" role="alert"><X size={14}/>{result.error}</p>}
     </div>
    </form>
   )}
  </div>
  <footer className="store-footer"><div className="footer-top"><Link className="brand footer-brand" href="/">ATLASEN<span>®</span></Link><div className="footer-column"><b>DESIGNER STUDIO</b><Link href="/designers">Bilgi</Link><Link href="/designers/submit">Başvuru</Link></div><div className="footer-column"><b>THE HOUSE</b><Link href="/">Mağaza</Link><Link href="/privacy">Gizlilik</Link></div></div><div className="footer-bottom"><span>© 2026 ATLASEN</span><span>FORM FOLLOWS ATTITUDE.</span></div></footer>
 </main>;
}
