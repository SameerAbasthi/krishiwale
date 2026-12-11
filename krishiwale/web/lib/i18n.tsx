"use client";
import {createContext,useContext,useState,ReactNode} from "react";
type Lang="en"|"hi";
const words={
 en:{tag:"Your farming companion.",phone:"Mobile number",otp:"OTP",send:"Send OTP",verify:"Verify",name:"Your name",district:"District",save:"Save profile",farms:"My farms",farm:"Farm name",area:"Area (acres)",add:"Add farm",scan:"Submit a crop photo",history:"Scan history",photo:"Choose crop photo",submit:"Submit for expert review",logout:"Sign out",back:"Back",loading:"Loading…",config:"Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Cloudflare Worker build variables, then redeploy."},
 hi:{tag:"आपका खेती का साथी।",phone:"मोबाइल नंबर",otp:"OTP",send:"OTP भेजें",verify:"जाँचें",name:"आपका नाम",district:"ज़िला",save:"प्रोफ़ाइल सहेजें",farms:"मेरे खेत",farm:"खेत का नाम",area:"क्षेत्रफल (एकड़)",add:"खेत जोड़ें",scan:"फसल की फोटो भेजें",history:"स्कैन इतिहास",photo:"फसल की फ़ोटो चुनें",submit:"विशेषज्ञ समीक्षा के लिए भेजें",logout:"साइन आउट",back:"वापस",loading:"लोड हो रहा है…",config:"Supabase सेट नहीं है। Cloudflare में NEXT_PUBLIC_SUPABASE_URL और NEXT_PUBLIC_SUPABASE_ANON_KEY जोड़ें और फिर deploy करें।"}
};
const C=createContext<{lang:Lang;toggle:()=>void;t:(k:string)=>string}>({lang:"hi",toggle:()=>{},t:k=>k});
export function I18nProvider({children}:{children:ReactNode}){const[lang,set]=useState<Lang>("hi");const toggle=()=>set(x=>x==="hi"?"en":"hi");return <C.Provider value={{lang,t:k=>words[lang][k as keyof typeof words.hi]||k,toggle}}>{children}</C.Provider>}
export const useI18n=()=>useContext(C);
