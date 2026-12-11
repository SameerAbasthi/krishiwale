"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function LandingPage() {
  const { lang, toggle } = useI18n();
  const hi = lang === "hi";
  const features = hi ? [
    ["🌾", "खेत का रिकॉर्ड", "अपने खेतों के नाम और क्षेत्रफल का रिकॉर्ड रखें।"],
    ["📷", "फसल की फोटो भेजें", "फसल की तस्वीर विशेषज्ञ समीक्षा के लिए भेजें।"],
    ["📱", "मोबाइल पर आसान", "मोबाइल पर सरल और सहज अनुभव।"],
    ["🔐", "मोबाइल OTP लॉगिन", "अपने मोबाइल नंबर से लॉगिन करें।"]
  ] : [
    ["🌾", "Farm profiles", "Keep your farm names and acreage organised in one place."],
    ["📷", "Crop photo submissions", "Submit crop photos for expert review. AI diagnosis is not active yet."],
    ["📱", "Mobile-friendly", "A simple experience designed to work well on your phone."],
    ["🔐", "Phone OTP sign-in", "Sign in with your mobile number when authentication is configured."]
  ];
  return <div className="space-y-9 pb-10">
    <header className="flex items-center justify-between gap-3">
      <Link href="/" className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">KRISHIWALE <span>🌱</span></Link>
      <div className="flex items-center gap-3"><button className="text-sm font-semibold" onClick={toggle}>{hi ? "English" : "हिंदी"}</button><Link href="/login" className="rounded-xl border border-forest px-4 py-2 text-sm font-bold">{hi ? "लॉग इन" : "Login"}</Link></div>
    </header>
    <section className="overflow-hidden rounded-3xl bg-forest px-6 py-9 text-white sm:px-9 sm:py-14">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-lime-200">{hi ? "आपका खेती का साथी" : "YOUR FARMING COMPANION"}</p>
      <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">{hi ? "बेहतर खेती की शुरुआत यहीं से।" : "A smarter companion for every farm."}</h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">{hi ? "अपने खेतों का रिकॉर्ड रखें और फसल की समस्या की तस्वीर विशेषज्ञ समीक्षा के लिए भेजें।" : "Organise your farm details, keep track of your plots and send crop photos for expert review."}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/login" className="rounded-xl bg-white px-6 py-3 text-center font-bold text-forest">{hi ? "शुरू करें" : "Get started"}</Link><a href="#features" className="rounded-xl border border-white/50 px-6 py-3 text-center font-semibold">{hi ? "सुविधाएँ देखें" : "Explore features"}</a></div>
    </section>
    <section id="features" className="space-y-4">
      <div><p className="text-xs font-extrabold tracking-[.16em] text-soil">{hi ? "KRISHIWALE की सुविधाएँ" : "MADE FOR FARMERS"}</p><h2 className="mt-2 text-2xl font-extrabold">{hi ? "आपके खेत, एक जगह" : "Everything starts with your farm"}</h2></div>
      <div className="grid gap-4 sm:grid-cols-2">{features.map(([icon,title,desc])=><article className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm" key={title}><div className="text-3xl">{icon}</div><h3 className="mt-3 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-forest/70">{desc}</p></article>)}</div>
    </section>
    <section className="rounded-3xl border border-forest/10 bg-white p-6 text-center shadow-sm"><h2 className="text-2xl font-extrabold">{hi ? "अपने खेत की जानकारी जोड़ें" : "Start by adding your farm"}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-forest/70">{hi ? "अपना अकाउंट बनाएं और खेत का रिकॉर्ड शुरू करें।" : "Create your account and begin building your farm profile."}</p><Link href="/login" className="btn mt-5 inline-block sm:max-w-xs">{hi ? "मोबाइल से लॉगिन करें" : "Continue with phone"}</Link></section>
    <footer className="text-center text-xs text-forest/60">© {new Date().getFullYear()} KRISHIWALE · {hi ? "आपका खेती का साथी" : "Your farming companion"}</footer>
  </div>;
}
