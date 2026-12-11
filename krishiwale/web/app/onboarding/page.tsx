"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {supabase} from "@/lib/supabase";
import {useUser,BIHAR_DISTRICTS}from "@/lib/useUser";
import {useI18n}from "@/lib/i18n";
export default function Onboarding(){
 const user=useUser(),router=useRouter(),{t,lang}=useI18n();
 const[name,setName]=useState(""),[district,setDistrict]=useState("Patna"),[err,setErr]=useState(""),[busy,setBusy]=useState(false);
 async function save(){
  if(!user)return;
  if(!name.trim()){setErr(lang==="hi"?"अपना नाम दर्ज करें।":"Please enter your name.");return;}
  setBusy(true);setErr("");
  const {error}=await supabase.from("farmer_profiles").upsert({user_id:user.id,full_name:name.trim(),district},{onConflict:"user_id"});
  setBusy(false);
  if(error)setErr(error.message);else router.replace("/home");
 }
 return <div className="mx-auto max-w-lg space-y-6 py-5">
  <header className="flex items-center justify-between"><Link href="/" className="text-2xl font-extrabold">KRISHIWALE 🌱</Link><span className="text-xs font-bold text-forest/60">PROFILE SETUP</span></header>
  <section className="rounded-3xl bg-forest p-6 text-white"><h1 className="text-3xl font-extrabold">{t("save")}</h1><p className="mt-2 text-sm text-white/80">{lang==="hi"?"अपनी जानकारी भरें ताकि हम आपका किसान प्रोफ़ाइल बना सकें।":"Add your details to create your farmer profile."}</p></section>
  <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
   <label className="block space-y-2 text-sm font-semibold">{t("name")}<input className="field" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder={lang==="hi"?"पूरा नाम":"Full name"}/></label>
   <label className="block space-y-2 text-sm font-semibold">{t("district")}<select className="field" value={district} onChange={e=>setDistrict(e.target.value)}>{BIHAR_DISTRICTS.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
   {err&&<p className="err" role="alert">{err}</p>}
   <button className="btn" disabled={busy||!name.trim()} onClick={save}>{busy?t("loading"):t("save")}</button>
  </section>
 </div>;
}
