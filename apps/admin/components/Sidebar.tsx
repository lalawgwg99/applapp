"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart2, ClipboardList, FileText, LayoutDashboard, MessageSquare, Users, Wrench } from "lucide-react";

const nav = [
  { href: "/",            label: "營運儀表板", icon: LayoutDashboard },
  { href: "/orders",      label: "案件管理",   icon: ClipboardList },
  { href: "/technicians", label: "技師管理",   icon: Wrench },
  { href: "/customers",   label: "會員管理",   icon: Users },
  { href: "/after-sales", label: "售後客訴",   icon: MessageSquare },
  { href: "/cms",         label: "CMS 頁面",   icon: FileText },
  { href: "/reports",     label: "數據報表",   icon: BarChart2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-white/45">Install OS</p>
        <p className="mt-3 text-xl font-black tracking-tight text-white">家電安裝營運台</p>
        <p className="mt-2 text-sm leading-6 text-white/62">
          管理冷氣、冰箱、洗衣機、電視案件，串接報價、派工與售後流程。
        </p>
      </div>

      <div className="mt-6 rounded-[24px] border border-white/8 bg-white/4 px-4 py-4 text-white/70">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">Today Focus</p>
        <p className="mt-3 text-sm leading-6">
          優先處理已報價未排程與待補件案件，避免訂單卡在人工交接。
        </p>
      </div>

      <nav className="mt-6 flex-1 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/" ? pathname === href : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`admin-sidebar-link ${isActive ? "admin-sidebar-link-active" : ""}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-[24px] border border-white/8 bg-black/20 px-4 py-4 text-sm text-white/72">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">Ops Rule</p>
        <p className="mt-3 leading-6">
          後台只做決策與派工，價格、風險與回收補助資料必須在案件頁一次看清。
        </p>
      </div>
    </aside>
  );
}
