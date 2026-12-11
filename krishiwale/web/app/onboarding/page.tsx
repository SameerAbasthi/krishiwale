"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {supabase} from "@/lib/supabase";
import {useUser,BIHAR_DISTRICTS} from "@/lib/useUser";
import {useI18n} from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

export default function Onboarding(){
 const user=useUser(),router=useRouter(),{t}=useI18n();
 const[name,setName]=useState(""),[district,setDistrict]=useState("Patna"),[err,setErr]=useState(""),[busy,setBusy]=useState(false);
 async function save(){
  if(!user)return;
  if(!name.trim()){setErr(t("nameRequired"));return;}
  setBusy(true);setErr("");
  const{error}=await supabase.from("farmer_profiles").upsert({user_id:user.id,full_name:name.trim(),district},{onConflict:"user_id"});
  setBusy(false);if(error)setErr(error.message);else router.replace("/home");
 }
 return <div className="mx-auto max-w-lg space-y-6 py-5">
  <header className="flex flex-wrap items-center justify-between gap-3"><Link href="/" className="text-2xl font-extrabold">KRISHIWALE 🌱</Link><LanguagePicker/></header>
  <section className="rounded-3xl bg-forest p-6 text-white"><p className="text-xs font-bold tracking-widest text-lime-200">{t("profileSetup")}</p><h1 className="mt-2 text-3xl font-extrabold">{t("save")}</h1><p className="mt-2 text-sm text-white/80">{t("profileIntro")}</p></section>
  <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
   <label className="block space-y-2 text-sm font-semibold">{t("name")}<input className="field" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder={t("fullNamePlaceholder")}/></label>
   <label className="block space-y-2 text-sm font-semibold">{t("district")}<select className="field" value={district} onChange={e=>setDistrict(e.target.value)}>{BIHAR_DISTRICTS.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
   {err&&<p className="err" role="alert">{err}</p>}
   <button className="btn w-full" disabled={busy||!name.trim()} onClick={save}>{busy?t("loading"):t("save")}</button>
  </section>
 </div>;
}
