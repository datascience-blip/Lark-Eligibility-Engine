"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Upload, ShieldCheck, Settings, History,
  ChevronLeft, ChevronRight, Zap
} from "lucide-react";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/securities", icon: Upload, label: "Securities Master" },
  { href: "/eligibility", icon: ShieldCheck, label: "Eligibility Check" },
  { href: "/lenders", icon: Settings, label: "Lender Config" },
  { href: "/history", icon: History, label: "Audit History" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside className={`${collapsed ? "w-16" : "w-60"} transition-all duration-300 bg-white border-r border-slate-200 flex flex-col min-h-screen relative`}>
      {/* Logo */}
      <div className="p-4 flex items-center gap-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm text-slate-800">Lark Engine</p>
            <p className="text-xs text-slate-400">Eligibility Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                ${active
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-200"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
            >
              <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${active ? "text-white" : "text-slate-400 group-hover:text-indigo-500"}`} size={18} />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-500 transition-colors shadow-sm"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className={`flex items-center gap-2 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
            LO
          </div>
          {!collapsed && (
            <div>
              <p className="text-xs font-medium text-slate-700">Lender Ops</p>
              <p className="text-xs text-slate-400">Admin</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
