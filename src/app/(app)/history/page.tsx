"use client";
import { History, CheckCircle2, XCircle, Search, Filter, Download } from "lucide-react";

export default function HistoryPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Audit History</h1>
          <p className="text-sm text-slate-400 mt-0.5">Full traceability of all uploads, checks and config changes</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 transition-colors">
          <Download size={15} /> Export Logs
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Events", value: "0", icon: <History size={16} />, color: "from-indigo-500 to-indigo-600" },
          { label: "Successful", value: "0", icon: <CheckCircle2 size={16} />, color: "from-emerald-500 to-emerald-600" },
          { label: "With Errors", value: "0", icon: <XCircle size={16} />, color: "from-rose-500 to-rose-600" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white`}>{s.icon}</div>
            <div>
              <p className="text-xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3 p-5 border-b border-slate-50">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-300" />
            <input
              placeholder="Search events..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button className="flex items-center gap-1.5 text-sm text-slate-500 border border-slate-200 px-3 py-2 rounded-xl hover:border-indigo-300 transition-colors">
            <Filter size={13} /> Filter
          </button>
        </div>

        <div className="flex flex-col items-center justify-center py-20 text-center">
          <History size={40} className="text-slate-200 mb-3" />
          <p className="text-slate-400 font-medium text-sm">No audit events yet</p>
          <p className="text-slate-300 text-xs mt-1">Events will appear here as you upload securities and run eligibility checks</p>
        </div>
      </div>
    </div>
  );
}
