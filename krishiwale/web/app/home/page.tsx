"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser } from "@/lib/useUser";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import LanguagePicker from "@/components/LanguagePicker";

type Farm = { id: string; name: string; area_acres: number | null };
export default function Home() {
  const user = useUser(), router = useRouter(), { t } = useI18n();
  const [farms,setFarms] = useState<Farm[]>([]);
  const [name,setName] = useState("");
  const [area,setArea] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.from("farms").select("id,name,area_acres").eq("owner_id",user.id).order("created_at",{ascending:false});
    if (error) setError(error.message); else setFarms((data || []) as Farm[]);
  },[user]);
  useEffect(() => { void load(); },[load]);
  async function add() {
    if (!user || !name.trim()) return;
    const parsed = area.trim() ? Number(area) : null;
    if (parsed !== null && (!Number.isFinite(parsed) || parsed <= 0)) { setError("Enter a valid farm area greater than zero."); return; }
    setBusy(true); setError("");
    const { error } = await supabase.from("farms").insert({owner_id:user.id,name:name.trim(),area_acres:parsed});
    setBusy(false);
    if (error) setError(error.message);
    else { setName(""); setArea(""); await load(); }
  }
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3"><Link href="/home" className="text-2xl font-extrabold">KRISHIWALE 🌱</Link><LanguagePicker/><button className="rounded-xl border border-forest/20 px-4 py-2 text-sm font-semibold" onClick={async()=>{await supabase.auth.signOut();router.replace("/");}}>{t("logout")}</button></header>
    <section className="rounded-3xl bg-forest p-6 text-white"><p className="text-sm text-lime-200">{t("dashboard")}</p><h1 className="mt-2 text-3xl font-extrabold">{t("yourFarms")}</h1><p className="mt-2 text-sm text-white/80">{t("intro")}</p><Link className="mt-5 inline-block rounded-xl bg-white px-5 py-3 font-bold text-forest" href="/scan">{t("scan")}</Link></section>
    <section className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{t("farms")}</h2><span className="rounded-full bg-forest/10 px-3 py-1 text-sm">{farms.length} farms</span></div>
      {farms.length===0 && <p className="rounded-2xl border border-dashed border-forest/25 p-5 text-sm text-forest/70">{t("noFarms")} {t("addFirst")}.</p>}
      {farms.map(f=><article className="rounded-2xl bg-white p-4 shadow-sm" key={f.id}><p className="font-bold">{f.name}</p><p className="mt-1 text-sm text-forest/65">{f.area_acres ?? "Area not set"} {f.area_acres ? "acres" : ""}</p></article>)}
    </section>
    <section className="rounded-2xl bg-white p-5 shadow-sm space-y-3"><h2 className="text-lg font-extrabold">{t("add")}</h2><input className="field" aria-label={t("farm")} placeholder={t("farm")} value={name} onChange={e=>setName(e.target.value)} /><input className="field" aria-label={t("area")} type="number" min="0.01" step="0.01" placeholder={t("area")} value={area} onChange={e=>setArea(e.target.value)} />{error&&<p className="err" role="alert">{error}</p>}<button className="btn" disabled={busy||!name.trim()} onClick={add}>{busy?t("loading"):t("add")}</button></section>
  </div>;
}
