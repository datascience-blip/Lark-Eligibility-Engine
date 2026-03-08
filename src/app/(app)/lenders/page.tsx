"use client";
import { useState, useEffect } from "react";
import { Edit3, Save, X, Plus, Trash2 } from "lucide-react";

type Lender = {
  id: number;
  lender_key: string;
  name: string;
  default_ltv: number;
  min_ticket: number;
  max_ticket: number;
  security_override: boolean;
  status: "active" | "inactive";
};

const COLORS = ["bg-blue-500","bg-orange-500","bg-purple-500","bg-red-500","bg-emerald-500","bg-pink-500","bg-amber-500","bg-teal-500"];
const fmt = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const blankNew = () => ({ name: "", default_ltv: 60, min_ticket: 100000, max_ticket: 50000000, security_override: true, status: "active" as "active" | "inactive" });

export default function LendersPage() {
  const [lenders, setLenders] = useState<Lender[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Partial<Lender>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newLender, setNewLender] = useState(blankNew());
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchLenders = async () => {
    const res = await fetch("/api/lenders");
    setLenders(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchLenders(); }, []);

  const addLender = async () => {
    if (!newLender.name.trim()) return;
    setSaving(true);
    await fetch("/api/lenders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newLender) });
    await fetchLenders();
    setShowAdd(false);
    setNewLender(blankNew());
    setSaving(false);
  };

  const saveEdit = async (id: number) => {
    setSaving(true);
    await fetch(`/api/lenders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editValues) });
    await fetchLenders();
    setEditingId(null);
    setSaving(false);
  };

  const removeLender = async (id: number) => {
    await fetch(`/api/lenders/${id}`, { method: "DELETE" });
    await fetchLenders();
    setDeleteConfirm(null);
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="bg-slate-50 rounded-xl p-3">
      <p className="text-xs text-slate-400 font-medium mb-1">{label}</p>
      {children}
    </div>
  );

  if (loading) return (
    <div className="p-6 flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Lender Configuration</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage default LTV, ticket sizes and rules per lender</p>
        </div>
        <button onClick={() => { setShowAdd(true); setNewLender(blankNew()); }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all">
          <Plus size={15} /> Add Lender
        </button>
      </div>

      {/* Add panel */}
      {showAdd && (
        <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-lg shadow-indigo-50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">New Lender</p>
            <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Lender Name *", field: "name", type: "text", placeholder: "e.g. SBI Bank" },
              { label: "Default LTV %", field: "default_ltv", type: "number" },
              { label: "Min Ticket (₹)", field: "min_ticket", type: "number" },
              { label: "Max Ticket (₹)", field: "max_ticket", type: "number" },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label className="text-xs text-slate-500 font-medium">{label}</label>
                <input type={type} value={(newLender as Record<string, unknown>)[field] as string}
                  placeholder={placeholder}
                  onChange={e => setNewLender({ ...newLender, [field]: type === "number" ? parseFloat(e.target.value) || 0 : e.target.value })}
                  className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            ))}
            <div>
              <label className="text-xs text-slate-500 font-medium">Status</label>
              <select value={newLender.status} onChange={e => setNewLender({ ...newLender, status: e.target.value as Lender["status"] })}
                className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 font-medium">Security Override LTV</label>
              <div className="mt-1 flex gap-2">
                {["Enabled", "Disabled"].map(opt => (
                  <button key={opt} onClick={() => setNewLender({ ...newLender, security_override: opt === "Enabled" })}
                    className={`flex-1 py-2 text-xs font-medium rounded-xl border transition-all ${(opt === "Enabled") === newLender.security_override ? "bg-indigo-500 text-white border-indigo-500" : "bg-slate-50 text-slate-500 border-slate-200 hover:border-indigo-300"}`}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={addLender} disabled={!newLender.name.trim() || saving}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Plus size={14} />} Add Lender
            </button>
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Lender cards */}
      <div className="grid gap-4">
        {lenders.map((l, idx) => {
          const isEditing = editingId === l.id;
          const isDeleting = deleteConfirm === l.id;
          return (
            <div key={l.id} className={`bg-white rounded-2xl border shadow-sm transition-all duration-200
              ${isEditing ? "border-indigo-200 shadow-indigo-50" : isDeleting ? "border-rose-200 shadow-rose-50" : "border-slate-100 hover:shadow-md"}`}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${COLORS[idx % COLORS.length]} flex items-center justify-center text-white font-bold text-sm`}>
                      {l.name.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{l.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{l.lender_key}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${l.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                      {l.status}
                    </span>
                    {isEditing ? (
                      <div className="flex gap-1.5">
                        <button onClick={() => saveEdit(l.id)} disabled={saving} className="flex items-center gap-1 text-xs bg-indigo-500 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-600 transition-colors">
                          <Save size={11} /> Save
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"><X size={14} /></button>
                      </div>
                    ) : isDeleting ? (
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-rose-500 font-medium">Remove this lender?</p>
                        <button onClick={() => removeLender(l.id)} className="text-xs bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-600 transition-colors font-medium">Yes, Remove</button>
                        <button onClick={() => setDeleteConfirm(null)} className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button onClick={() => { setEditingId(l.id); setEditValues({ ...l }); }} className="flex items-center gap-1 text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                          <Edit3 size={11} /> Edit
                        </button>
                        <button onClick={() => setDeleteConfirm(l.id)} className="flex items-center gap-1 text-xs text-rose-400 border border-rose-100 px-3 py-1.5 rounded-lg hover:bg-rose-50 hover:border-rose-300 transition-colors">
                          <Trash2 size={11} /> Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Field label="Default LTV">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <input type="number" value={editValues.default_ltv} onChange={e => setEditValues({ ...editValues, default_ltv: parseFloat(e.target.value) })}
                          className="w-14 bg-white border border-indigo-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-800 focus:outline-none" />
                        <span className="text-sm text-slate-600">%</span>
                      </div>
                    ) : <p className="text-lg font-bold text-slate-800">{l.default_ltv}%</p>}
                  </Field>
                  <Field label="Min Ticket">
                    {isEditing ? (
                      <input type="number" value={editValues.min_ticket} onChange={e => setEditValues({ ...editValues, min_ticket: parseFloat(e.target.value) })}
                        className="w-full bg-white border border-indigo-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-800 focus:outline-none" />
                    ) : <p className="text-sm font-bold text-slate-800">{fmt(l.min_ticket)}</p>}
                  </Field>
                  <Field label="Max Ticket">
                    {isEditing ? (
                      <input type="number" value={editValues.max_ticket} onChange={e => setEditValues({ ...editValues, max_ticket: parseFloat(e.target.value) })}
                        className="w-full bg-white border border-indigo-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-800 focus:outline-none" />
                    ) : <p className="text-sm font-bold text-slate-800">{fmt(l.max_ticket)}</p>}
                  </Field>
                  <Field label="Security Override LTV">
                    {isEditing ? (
                      <button onClick={() => setEditValues({ ...editValues, security_override: !editValues.security_override })}
                        className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${editValues.security_override ? "bg-indigo-100 text-indigo-600" : "bg-slate-200 text-slate-500"}`}>
                        {editValues.security_override ? "Enabled" : "Disabled"}
                      </button>
                    ) : <p className={`text-sm font-bold ${l.security_override ? "text-indigo-600" : "text-slate-400"}`}>{l.security_override ? "Enabled" : "Disabled"}</p>}
                  </Field>
                </div>
              </div>
            </div>
          );
        })}
        {lenders.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
            <p className="text-slate-400 text-sm font-medium">No lenders configured</p>
            <p className="text-slate-300 text-xs mt-1">Click "Add Lender" to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
