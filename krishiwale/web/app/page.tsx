"use client";
import Link from "next/link";
import {useI18n} from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";
export default function LandingPage(){
 const{t}=useI18n();
 const features=[["🌾",t("farmsTitle"),t("farmDesc")],["📷",t("photoTitle"),t("photoDesc")],["📱",t("mobileTitle"),t("mobileDesc")],["🔐",t("otpTitle"),t("otpDesc")]];
 return <div className="mx-auto max-w-6xl space-y-10 pb-12">
  <header className="flex flex-wrap items-center justify-between gap-4"><Link href="/" className="text-2xl font-black tracking-tight text-forest sm:text-3xl">KRISHIWALE <span>🌱</span></Link><div className="flex flex-wrap items-center gap-3"><LanguagePicker/><Link href="/login" className="rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white">{t("login")}</Link></div></header>
  <section className="relative overflow-hidden rounded-[2rem] bg-[#183f2c] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16"><div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[48px] border-white/[.06]"/><div className="relative max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#c8e66a]">{t("madeFor")}</p><h1 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">{t("hero")}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">{t("intro")}</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="rounded-2xl bg-[#c8e66a] px-6 py-3.5 font-extrabold text-[#183f2c]">{t("getStarted")} ↗</Link><a href="#features" className="rounded-2xl border border-white/30 px-6 py-3.5 font-bold text-white">{t("explore")}</a></div></div></section>
  <section id="features" className="space-y-5"><div><p className="text-xs font-black tracking-[.18em] text-[#68804d]">{t("features")}</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">{t("farmsTitle")}</h2></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(([icon,title,desc])=><article key={title} className="rounded-3xl border border-[#e4eadd] bg-white p-5 shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef4e7] text-2xl">{icon}</div><h3 className="mt-5 font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#68796d]">{desc}</p></article>)}</div></section>
  <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#e3eadd] bg-[#edf3e5] p-7 sm:flex-row sm:items-center sm:p-9"><div><h2 className="text-2xl font-black">{t("getStarted")}</h2><p className="mt-2 text-sm text-[#68796d]">{t("intro")}</p></div><Link href="/login" className="rounded-2xl bg-forest px-6 py-3 font-bold text-white">{t("continue")} ↗</Link></section>
  <footer className="border-t border-[#e5eadd] pt-5 text-center text-xs text-[#7b897c]">© {new Date().getFullYear()} KRISHIWALE · {t("tag")}</footer>
 </div>;
}
