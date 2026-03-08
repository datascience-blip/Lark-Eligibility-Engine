"use client";
import { useEffect, useState } from "react";
import { Upload, ShieldCheck, TrendingUp, Database, Building2, FileSpreadsheet, ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import StatCard from "@/components/StatCard";

type Lender = { id: number; name: string; status: string };

export default function DashboardPage() {
  const [lenders, setLenders] = useState<Lender[]>([]);
  const [secCounts, setSecCounts] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/lenders").then(r => r.json()).then(async (ls: Lender[]) => {
      setLenders(ls);
      // Fetch security counts per lender
      const counts: Record<number, number> = {};
      await Promise.all(ls.map(async l => {
        const r = await fetch(`/api/securities?lender_id=${l.id}&limit=1`);
        const d = await r.json();
        counts[l.id] = d.total || 0;
      }));
      setSecCounts(counts);
      setLoading(false);
    });
  }, []);

  const activeLenders = lenders.filter(l => l.status === "active").length;
  const totalSec = Object.values(secCounts).reduce((a, b) => a + b, 0);

  const COLORS = ["bg-blue-500","bg-orange-500","bg-purple-500","bg-emerald-500","bg-pink-500"];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">Connected to PostgreSQL · larkEligibleEngine</p>
        </div>
        <div className="flex gap-2">
          <Link href="/securities" className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all">
            <Upload size={15} /> Upload Securities
          </Link>
          <Link href="/eligibility" className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:border-indigo-300 hover:text-indigo-600 transition-all">
            <ShieldCheck size={15} /> Check Eligibility
          </Link>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 p-6 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-10 w-32 h-32 rounded-full bg-white blur-2xl" />
          <div className="absolute bottom-2 right-40 w-20 h-20 rounded-full bg-white blur-xl" />
        </div>
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-indigo-200 text-xs font-medium uppercase tracking-widest mb-1">PostgreSQL · larkEligibleEngine</p>
            <h2 className="text-xl font-bold mb-1">
              {loading ? "Loading..." : lenders.length === 0 ? "No lenders configured" : `${activeLenders} Active Lender${activeLenders !== 1 ? "s" : ""} · ${totalSec.toLocaleString()} Securities`}
            </h2>
            <p className="text-indigo-200 text-sm">Real-time eligibility engine · &lt;1s response</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-3xl font-black">{loading ? "—" : totalSec.toLocaleString()}</p>
            <p className="text-indigo-200 text-xs">Total securities in DB</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Lenders" value={loading ? "—" : String(lenders.length)} icon={<Building2 size={18} />} gradient="bg-gradient-to-br from-indigo-500 to-indigo-600" />
        <StatCard label="Active Lenders" value={loading ? "—" : String(activeLenders)} icon={<Database size={18} />} gradient="bg-gradient-to-br from-purple-500 to-purple-600" />
        <StatCard label="Total Securities" value={loading ? "—" : totalSec.toLocaleString()} icon={<ShieldCheck size={18} />} gradient="bg-gradient-to-br from-violet-500 to-violet-600" />
        <StatCard label="Avg Response" value="<1s" icon={<TrendingUp size={18} />} gradient="bg-gradient-to-br from-fuchsia-500 to-fuchsia-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lenders panel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <Building2 size={16} className="text-indigo-500" />
              <h3 className="font-semibold text-slate-800 text-sm">Configured Lenders</h3>
            </div>
            <Link href="/lenders" className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1">Manage <ArrowRight size={12} /></Link>
          </div>
          <div className="p-4">
            {loading ? (
              <div className="flex items-center justify-center py-8"><div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" /></div>
            ) : lenders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Building2 size={32} className="text-slate-200 mb-2" />
                <p className="text-sm text-slate-400 font-medium">No lenders added yet</p>
                <Link href="/lenders" className="mt-3 flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium">
                  <Plus size={12} /> Add your first lender
                </Link>
              </div>
            ) : lenders.map((l, i) => (
              <div key={l.id} className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${COLORS[i % COLORS.length]}`}>
                  {l.name.slice(0,2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{l.name}</p>
                  <p className="text-xs text-slate-400">{(secCounts[l.id] || 0).toLocaleString()} securities</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${l.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                  {l.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 p-5 border-b border-slate-50">
            <ShieldCheck size={16} className="text-purple-500" />
            <h3 className="font-semibold text-slate-800 text-sm">Quick Actions</h3>
          </div>
          <div className="p-4 space-y-2">
            {[
              { href: "/lenders", icon: <Building2 size={16} className="text-indigo-500" />, label: "Configure Lenders", desc: "Add, edit or remove lender rules" },
              { href: "/securities", icon: <FileSpreadsheet size={16} className="text-purple-500" />, label: "Browse Securities", desc: `${totalSec.toLocaleString()} ISINs across ${lenders.length} lenders` },
              { href: "/eligibility", icon: <ShieldCheck size={16} className="text-violet-500" />, label: "Check Eligibility", desc: "Real-time ISIN matching from DB" },
            ].map(a => (
              <Link key={a.href} href={a.href} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-slate-50 group-hover:bg-white flex items-center justify-center">{a.icon}</div>
                <div>
                  <p className="text-sm font-medium text-slate-700">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.desc}</p>
                </div>
                <ArrowRight size={14} className="ml-auto text-slate-300 group-hover:text-indigo-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
