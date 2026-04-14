import Link from "next/link";
import { ArrowUpRight, Phone, Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 px-3 py-3 sm:px-5">
      <div className="page-wrap">
        <div className="surface-panel flex h-[72px] items-center justify-between rounded-full px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--navy)] text-white">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-sm font-black tracking-[0.16em] text-[var(--navy)]">INSTALL OS</p>
              <p className="text-xs text-[var(--page-muted)]">家電配裝平台</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--page-muted)] lg:flex">
            <Link href="/services" className="transition hover:text-[var(--navy)]">服務項目</Link>
            <Link href="/orders/track" className="transition hover:text-[var(--navy)]">查詢訂單</Link>
            <Link href="/service-requests/new" className="transition hover:text-[var(--navy)]">建立案件</Link>
          </nav>
          <div className="flex items-center gap-2">
            <a href="tel:0800000000" className="hidden items-center gap-2 rounded-full border border-[rgba(24,56,71,0.12)] px-4 py-2 text-sm font-semibold text-[var(--navy)] sm:flex">
              <Phone size={16} />
              0800-000-000
            </a>
            <Link href="/service-requests/new" className="button-primary gap-2">
              立即預檢
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

