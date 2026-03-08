"use client";
import { useState, useEffect, useCallback } from "react";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Download, ChevronDown, Search } from "lucide-react";

type Lender = { id: number; name: string; lender_key: string; status: string };
type Security = { isin: string; scheme_name: string; asset_type: string; max_ltv: number; status: string };
type UploadState = "idle" | "uploading" | "done";

export default function SecuritiesPage() {
  const [lenders, setLenders] = useState<Lender[]>([]);
  const [selectedLenderId, setSelectedLenderId] = useState<number | null>(null);
  const [securities, setSecurities] = useState<Security[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [loadingSec, setLoadingSec] = useState(false);

  useEffect(() => {
    fetch("/api/lenders").then(r => r.json()).then((ls: Lender[]) => {
      setLenders(ls);
      if (ls.length > 0) setSelectedLenderId(ls[0].id);
    });
  }, []);

  const fetchSecurities = useCallback(async () => {
    if (!selectedLenderId) return;
    setLoadingSec(true);
    const res = await fetch(`/api/securities?lender_id=${selectedLenderId}&search=${encodeURIComponent(search)}&page=${page}&limit=50`);
    const data = await res.json();
    setSecurities(data.securities || []);
    setTotal(data.total || 0);
    setLoadingSec(false);
  }, [selectedLenderId, search, page]);

  useEffect(() => { fetchSecurities(); }, [fetchSecurities]);
  useEffect(() => { setPage(1); }, [selectedLenderId, search]);

  const handleUpload = () => {
    setUploadState("uploading");
    setUploadProgress(0);
    const iv = setInterval(() => {
      setUploadProgress(p => { if (p >= 100) { clearInterval(iv); setUploadState("done"); return 100; } return p + 10; });
    }, 150);
  };

  const selectedLender = lenders.find(l => l.id === selectedLenderId);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Securities Master</h1>
          <p className="text-sm text-slate-400 mt-0.5">Lender-wise approved securities from PostgreSQL</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 transition-colors">
          <Download size={15} /> Export Template
        </button>
      </div>

      {lenders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-16 text-center">
          <FileSpreadsheet size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No lenders in database</p>
          <p className="text-slate-400 text-sm mt-1">Add lenders from the <a href="/lenders" className="text-indigo-500 underline">Lender Config</a> page</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Select Lender</label>
              <div className="relative mt-2">
                <select value={selectedLenderId ?? ""} onChange={e => setSelectedLenderId(Number(e.target.value))}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                  {lenders.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Upload New File</label>
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); handleUpload(); }}
                onClick={handleUpload}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer
                  ${dragging ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}`}>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mx-auto mb-3">
                  <Upload size={20} className="text-indigo-500" />
                </div>
                <p className="text-sm font-medium text-slate-700">Drop Excel file here</p>
                <p className="text-xs text-slate-400 mt-1">or click to browse · .xlsx / .csv</p>
              </div>

              {uploadState !== "idle" && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{uploadState === "uploading" ? "Processing..." : "Complete"}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${uploadState === "done" ? "bg-emerald-400" : "bg-gradient-to-r from-indigo-500 to-purple-500"}`}
                      style={{ width: `${uploadProgress}%` }} />
                  </div>
                  {uploadState === "done" && (
                    <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 rounded-xl p-3">
                      <CheckCircle2 size={14} />
                      <p className="text-xs font-medium">File uploaded successfully</p>
                    </div>
                  )}
                </div>
              )}
              <button onClick={handleUpload} className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all">
                Upload & Validate
              </button>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
              <p className="text-xs font-semibold text-indigo-700 mb-1">DB Summary</p>
              <p className="text-sm font-bold text-indigo-800">{total.toLocaleString()} securities</p>
              <p className="text-xs text-indigo-500 mt-0.5">for {selectedLender?.name}</p>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle size={14} className="text-amber-500" />
                <p className="text-xs font-semibold text-amber-700">Required Columns</p>
              </div>
              {["ISIN Code", "Scheme Name", "Max LTV (decimal, e.g. 0.5)"].map(f => (
                <div key={f} className="flex items-center gap-2 text-xs text-amber-600 mt-1">
                  <div className="w-1 h-1 rounded-full bg-amber-400" />{f}
                </div>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 p-5 border-b border-slate-50">
              <FileSpreadsheet size={16} className="text-indigo-500 flex-shrink-0" />
              <h3 className="font-semibold text-slate-800 text-sm flex-1 truncate">{selectedLender?.name}</h3>
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-2 text-slate-300" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search ISIN or name..."
                  className="pl-7 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-400 w-44" />
              </div>
            </div>

            {loadingSec ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : securities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                <FileSpreadsheet size={36} className="text-slate-200 mb-3" />
                <p className="text-slate-400 text-sm font-medium">{search ? "No results found" : "No securities for this lender"}</p>
              </div>
            ) : (
              <>
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-slate-400 uppercase tracking-wide border-b border-slate-50">
                        <th className="text-left px-5 py-3 font-medium">ISIN</th>
                        <th className="text-left px-5 py-3 font-medium">Scheme Name</th>
                        <th className="text-left px-5 py-3 font-medium">Type</th>
                        <th className="text-left px-5 py-3 font-medium">Max LTV</th>
                        <th className="text-left px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {securities.map((s, i) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-2.5 font-mono text-xs text-slate-500">{s.isin}</td>
                          <td className="px-5 py-2.5 text-slate-700 text-xs max-w-xs truncate">{s.scheme_name}</td>
                          <td className="px-5 py-2.5">
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-600">{s.asset_type}</span>
                          </td>
                          <td className="px-5 py-2.5 font-semibold text-slate-800 text-sm">{s.max_ltv}%</td>
                          <td className="px-5 py-2.5">
                            <span className="flex items-center gap-1 text-emerald-600 text-xs"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Active</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-t border-slate-50">
                  <p className="text-xs text-slate-400">Showing {((page-1)*50)+1}–{Math.min(page*50, total)} of {total.toLocaleString()}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                      className="text-xs px-3 py-1 border border-slate-200 rounded-lg hover:border-indigo-300 disabled:opacity-40 transition-colors">Prev</button>
                    <button onClick={() => setPage(p => p+1)} disabled={page * 50 >= total}
                      className="text-xs px-3 py-1 border border-slate-200 rounded-lg hover:border-indigo-300 disabled:opacity-40 transition-colors">Next</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
