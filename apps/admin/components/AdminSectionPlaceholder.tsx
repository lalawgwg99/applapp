import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PlaceholderItem = {
  title: string;
  description: string;
};

type AdminSectionPlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  focus: string[];
  upcoming: PlaceholderItem[];
  primaryHref?: string;
  primaryLabel?: string;
};

export default function AdminSectionPlaceholder({
  eyebrow,
  title,
  description,
  icon: Icon,
  focus,
  upcoming,
  primaryHref = "/orders",
  primaryLabel = "回到案件管理",
}: AdminSectionPlaceholderProps) {
  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-white/64">
              <Icon size={14} />
              {eyebrow}
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">{title}</h1>
            <p className="mt-4 text-sm leading-7 text-white/68 sm:text-base">{description}</p>
          </div>

          <Link href={primaryHref} className="admin-button-ghost gap-2 self-start lg:self-auto">
            {primaryLabel}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="admin-panel rounded-[30px] p-6">
          <p className="admin-stat-label">Focus</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">這個模組應該解的事</h2>
          <div className="mt-6 space-y-3">
            {focus.map((item, index) => (
              <div key={item} className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">Priority 0{index + 1}</p>
                <p className="mt-3 text-sm leading-7 text-[var(--admin-ink)]">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel rounded-[30px] p-6">
          <p className="admin-stat-label">Upcoming Blocks</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">建議資訊架構</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {upcoming.map((item) => (
              <div key={item.title} className="rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/76 px-4 py-4">
                <p className="text-base font-bold text-[var(--admin-ink)]">{item.title}</p>
                <p className="mt-2 text-sm leading-7 text-[var(--admin-muted)]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
