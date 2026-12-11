"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {supabase,configured} from "@/lib/supabase";
import {useI18n} from "@/lib/i18n";

export default function Login(){
 const {t,toggle,lang}=useI18n();
 const [phone,setPhone]=useState(""),[otp,setOtp]=useState(""),[sent,setSent]=useState(false),[err,setErr]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function send(){
  if(!/^\d{10}$/.test(phone)){setErr(lang==="hi"?"10 अंकों का मोबाइल नंबर दर्ज करें।":"Enter a valid 10-digit mobile number.");return;}
  setBusy(true);setErr("");
  const {error}=await supabase.auth.signInWithOtp({phone:"+91"+phone});
  setBusy(false);
  if(error)setErr(error.message);else setSent(true);
 }
 async function verify(){
  if(!/^\d{6}$/.test(otp)){setErr(lang==="hi"?"6 अंकों का OTP दर्ज करें।":"Enter the 6-digit OTP.");return;}
  setBusy(true);setErr("");
  const {error}=await supabase.auth.verifyOtp({phone:"+91"+phone,token:otp,type:"sms"});
  setBusy(false);
  if(error)setErr(error.message);else router.replace("/onboarding");
 }
 return <div className="mx-auto max-w-lg space-y-7 py-5">
  <header className="flex items-center justify-between"><Link href="/" className="text-2xl font-extrabold text-forest">KRISHIWALE 🌱</Link><button className="text-sm font-semibold" onClick={toggle}>{lang==="hi"?"English":"हिंदी"}</button></header>
  <section className="rounded-3xl bg-forest p-6 text-white"><p className="text-sm font-bold tracking-widest text-lime-200">WELCOME TO KRISHIWALE</p><h1 className="mt-3 text-3xl font-extrabold">{lang==="hi"?"अपने खेत से जुड़ें":"Sign in to your farm"}</h1><p className="mt-2 text-sm text-white/80">{t("tag")}</p></section>
  {!configured&&<p className="err" role="alert">{t("config")}</p>}
  <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
   <label className="block space-y-2 font-semibold">{t("phone")}<div className="flex gap-2"><span className="flex items-center rounded-xl border border-forest/20 bg-mist px-3">+91</span><input className="field" aria-label={t("phone")} autoComplete="tel-national" inputMode="numeric" value={phone} maxLength={10} placeholder="10-digit mobile number" onChange={e=>setPhone(e.target.value.replace(/\D/g,""))}/></div></label>
   {sent&&<label className="block space-y-2 font-semibold">{t("otp")}<input className="field" aria-label={t("otp")} autoComplete="one-time-code" inputMode="numeric" value={otp} maxLength={6} placeholder="6-digit OTP" onChange={e=>setOtp(e.target.value.replace(/\D/g,""))}/></label>}
   {err&&<p className="err" role="alert">{err}</p>}
   <button className="btn" disabled={!configured||busy||phone.length!==10||(sent&&otp.length!==6)} onClick={sent?verify:send}>{busy?t("loading"):sent?t("verify"):t("send")}</button>
   {sent&&<button className="w-full py-2 text-sm font-semibold text-forest underline" onClick={()=>{setSent(false);setOtp("");setErr("");}}>{lang==="hi"?"नंबर बदलें":"Change phone number"}</button>}
  </section>
  <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{lang==="hi"?"मुख्य पृष्ठ पर वापस जाएँ":"Back to home"}</Link></p>
 </div>;
}
