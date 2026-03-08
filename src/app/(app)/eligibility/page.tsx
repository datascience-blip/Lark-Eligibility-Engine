"use client";
import { useState, useEffect } from "react";
import { ShieldCheck, Plus, Trash2, CheckCircle2, XCircle, Zap, Building2 } from "lucide-react";
import Link from "next/link";

type Lender = { id: number; name: string; default_ltv: number; status: string };
type Security = { isin: string; quantity: string; price: string };
type Result = { lender_id: number; lender_name: string; eligible: boolean; eligible_amount: number; approved_isins: string[]; rejected_isins: string[]; ltv_applied: number };

const COLORS = ["bg-blue-500","bg-orange-500","bg-purple-500","bg-emerald-500","bg-pink-500","bg-amber-500"];
const fmt = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function EligibilityPage() {
  const [lenders, setLenders] = useState<Lender[]>([]);
  const [securities, setSecurities] = useState<Security[]>([{ isin: "", quantity: "", price: "" }]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);

  useEffect(() => {
    fetch("/api/lenders").then(r => r.json()).then((ls: Lender[]) => {
      setLenders(ls);
      setSelectedIds(ls.filter(l => l.status === "active").map(l => l.id));
    });
  }, []);

  const toggleLender = (id: number) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleCheck = async () => {
    const validSec = securities.filter(s => s.isin.trim());
    if (!validSec.length || !selectedIds.length) return;
    setChecking(true); setResults(null);
    const res = await fetch("/api/eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lender_ids: selectedIds, securities: validSec }),
    });
    setResults(await res.json());
    setChecking(false);
  };

  const totalValue = securities.reduce((s, sec) => s + (parseFloat(sec.quantity)||0)*(parseFloat(sec.price)||0), 0);

  if (lenders.length === 0) return (
    <div className="p-6 flex flex-col items-center justify-center h-96 text-center">
      <Building2 size={40} className="text-slate-200 mb-3" />
      <p className="text-slate-500 font-medium">No lenders configured</p>
      <Link href="/lenders" className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg transition-all">Go to Lender Config</Link>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Eligibility Check</h1>
        <p className="text-sm text-slate-400 mt-0.5">Real-time lender-wise check against the database</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Securities input */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Securities to Check</h3>
              <button onClick={() => setSecurities([...securities, { isin: "", quantity: "", price: "" }])}
                className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium"><Plus size={12} /> Add</button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-slate-400 font-medium uppercase tracking-wide">
              <span>ISIN</span><span>Qty</span><span>Price (₹)</span>
            </div>
            {securities.map((s, i) => (
              <div key={i} className="grid grid-cols-3 gap-2 group">
                <input value={s.isin} onChange={e => setSecurities(securities.map((x, j) => j===i ? {...x, isin: e.target.value} : x))}
                  placeholder="INE..." className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100" />
                <input type="number" value={s.quantity} onChange={e => setSecurities(securities.map((x, j) => j===i ? {...x, quantity: e.target.value} : x))}
                  placeholder="0" className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100" />
                <div className="flex gap-1">
                  <input type="number" value={s.price} onChange={e => setSecurities(securities.map((x, j) => j===i ? {...x, price: e.target.value} : x))}
                    placeholder="0" className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100" />
                  {securities.length > 1 && (
                    <button onClick={() => setSecurities(securities.filter((_, j) => j !== i))} className="text-slate-300 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <p className="text-xs text-slate-400 border-t border-slate-50 pt-2">Total: <span className="font-semibold text-slate-700">{fmt(totalValue)}</span></p>
          </div>

          {/* Lender selector */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700">Check Against</h3>
            {lenders.map((l, i) => (
              <label key={l.id} className="flex items-center gap-2.5 cursor-pointer group">
                <div onClick={() => toggleLender(l.id)}
                  className={`w-4 h-4 rounded flex items-center justify-center transition-all ${selectedIds.includes(l.id) ? "bg-indigo-500" : "border-2 border-slate-200 group-hover:border-indigo-300"}`}>
                  {selectedIds.includes(l.id) && <CheckCircle2 size={10} className="text-white" />}
                </div>
                <div className={`w-5 h-5 rounded flex items-center justify-center text-white text-xs font-bold ${COLORS[i % COLORS.length]}`}>{l.name.slice(0,1)}</div>
                <span className="text-sm text-slate-700">{l.name}</span>
                <span className="text-xs text-slate-400 ml-auto">LTV {l.default_ltv}%</span>
              </label>
            ))}
          </div>

          <button onClick={handleCheck} disabled={checking || !selectedIds.length || securities.every(s => !s.isin.trim())}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {checking ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Checking...</> : <><Zap size={16} /> Run Eligibility Check</>}
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {!results && !checking && (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 h-64 flex flex-col items-center justify-center text-slate-400">
              <ShieldCheck size={40} className="mb-3 text-slate-200" />
              <p className="text-sm font-medium">Results will appear here</p>
              <p className="text-xs mt-1">Enter ISINs and click Run — matched against real DB</p>
            </div>
          )}
          {checking && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-64 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center animate-pulse">
                <ShieldCheck size={24} className="text-white" />
              </div>
              <p className="text-sm font-medium text-slate-700">Querying database...</p>
              <p className="text-xs text-slate-400">Matching ISINs across {selectedIds.length} lender(s)</p>
            </div>
          )}
          {results && results.map((r, i) => (
            <div key={i} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${r.eligible ? "border-emerald-100" : "border-rose-100"}`}>
              <div className={`px-5 py-4 flex items-center justify-between ${r.eligible ? "bg-emerald-50" : "bg-rose-50"}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${COLORS[i % COLORS.length]}`}>
                    {r.lender_name.slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{r.lender_name}</p>
                    <p className="text-xs text-slate-500">LTV {r.ltv_applied}% applied</p>
                  </div>
                </div>
                <div className="text-right">
                  {r.eligible ? (
                    <><p className="text-lg font-bold text-emerald-600">{fmt(r.eligible_amount)}</p>
                    <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full font-medium">Approved</span></>
                  ) : (
                    <><p className="text-sm font-semibold text-rose-500">Not Eligible</p>
                    <span className="text-xs bg-rose-100 text-rose-500 px-2 py-0.5 rounded-full font-medium">Rejected</span></>
                  )}
                </div>
              </div>
              <div className="px-5 py-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 font-medium mb-1.5">Approved ({r.approved_isins.length})</p>
                  {r.approved_isins.length > 0 ? r.approved_isins.map(isin => (
                    <div key={isin} className="flex items-center gap-1.5 text-xs text-emerald-600 mb-0.5">
                      <CheckCircle2 size={10} /><span className="font-mono">{isin}</span>
                    </div>
                  )) : <p className="text-xs text-slate-300">None matched in DB</p>}
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium mb-1.5">Rejected ({r.rejected_isins.length})</p>
                  {r.rejected_isins.map(isin => (
                    <div key={isin} className="flex items-center gap-1.5 text-xs text-rose-400 mb-0.5">
                      <XCircle size={10} /><span className="font-mono">{isin}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
