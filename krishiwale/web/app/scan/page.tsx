"use client";
import{useEffect,useState}from"react";import Link from"next/link";import{useUser}from"@/lib/useUser";import{supabase}from"@/lib/supabase";import{useI18n}from"@/lib/i18n";import LanguagePicker from"@/components/LanguagePicker";
export default function Scan(){
 const u=useUser(),{t}=useI18n();const[crops,setCrops]=useState<any[]>([]),[crop,setCrop]=useState(""),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
 useEffect(()=>{supabase.from("crops").select("id,name_en,name_hi").order("name_en").then(({data})=>setCrops(data||[]))},[]);
 async function submit(){
  if(!u||!crop||!file){setMsg(t("chooseCropAndPhoto"));return;}
  if(file.size>10*1024*1024){setMsg(t("photoTooLarge"));return;}
  const api=process.env.NEXT_PUBLIC_API_BASE_URL;if(!api){setMsg(t("apiMissing"));return;}
  setBusy(true);setMsg("");
  try{const{data:{session},error}=await supabase.auth.getSession();if(error||!session?.access_token)throw new Error(t("signInAgain"));
   const form=new FormData();form.set("cropId",crop);form.set("plantPart","leaf");form.set("image",file);
   const response=await fetch(api.replace(/\/$/,"")+"/v1/scans",{method:"POST",headers:{Authorization:"Bearer "+session.access_token},body:form});
   const result=await response.json();if(!response.ok)throw new Error(result.error||t("uploadFailed"));setMsg(t("scanSubmitted"));setFile(null);
  }catch(e){setMsg(e instanceof Error?e.message:t("uploadFailed"));}finally{setBusy(false);}
 }
 return <div className="mx-auto max-w-2xl space-y-5 py-4">
  <header className="flex flex-wrap items-center justify-between gap-3"><Link href="/home" className="text-sm font-bold text-forest">← {t("back")}</Link><LanguagePicker/></header>
  <section className="rounded-3xl bg-forest p-6 text-white"><p className="text-xs font-bold tracking-widest text-lime-200">{t("madeFor")}</p><h1 className="mt-2 text-3xl font-black">{t("scan")}</h1><p className="mt-3 text-sm leading-6 text-white/80">{t("scanNotice")}</p></section>
  <section className="panel space-y-4">
   <label className="block space-y-2 text-sm font-semibold">{t("selectCrop")}<select className="field" value={crop} onChange={e=>setCrop(e.target.value)}><option value="">{t("selectCrop")}</option>{crops.map(c=><option key={c.id} value={c.id}>{c.name_en}{c.name_hi?" / "+c.name_hi:""}</option>)}</select></label>
   <label className="block space-y-2 text-sm font-semibold">{t("photo")}<input className="field" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
   {file&&<p className="text-sm text-forest/70">{file.name} · {(file.size/1024/1024).toFixed(1)} MB</p>}
   {msg&&<p className="rounded-xl bg-[#fff4e9] p-3 text-sm text-[#8a4a20]" role="status">{msg}</p>}
   <button className="btn w-full" disabled={busy||!crop||!file} onClick={submit}>{busy?t("loading"):t("submit")}</button>
  </section></div>;
}
