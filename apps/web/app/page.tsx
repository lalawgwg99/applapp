import Link from "next/link";
import { AirVent, ArrowRight, CalendarRange, FileSearch2, Refrigerator, ShieldCheck, Tv, WashingMachine, Wind } from "lucide-react";

const services = [
  { slug: "ac-install", label: "冷氣安裝", icon: AirVent, desc: "分離式、窗型、變頻冷氣安裝" },
  { slug: "ac-repair", label: "冷氣維修", icon: AirVent, desc: "不冷、漏水、異音等故障排除" },
  { slug: "ac-clean", label: "冷氣清洗", icon: Wind, desc: "深層清洗、除菌、提升效能" },
  { slug: "fridge-repair", label: "冰箱維修", icon: Refrigerator, desc: "不冷、結冰、壓縮機等問題" },
  { slug: "washer-repair", label: "洗衣機維修", icon: WashingMachine, desc: "不脫水、漏水、異音排除" },
  { slug: "tv-repair", label: "電視維修", icon: Tv, desc: "無畫面、花屏、音效問題" },
];

export default function HomePage() {
  return (
    <>
      <section className="section-block pb-10 pt-8 sm:pt-12">
        <div className="page-wrap">
          <div className="hero-grid items-stretch">
            <div className="space-y-6">
              <span className="eyebrow">Taiwan Appliance Install OS</span>
              <div className="space-y-5">
                <h1 className="headline-xl max-w-4xl">把家電銷售後最混亂的那一段，做成清楚、可預約、可驗證的服務體驗。</h1>
                <p className="body-lg max-w-2xl">
                  專注冷氣、冰箱、洗衣機與電視。先做購前預檢，再給透明報價，最後只顯示真正能履約的時段。
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/service-requests/new" className="button-primary gap-2">
                  建立安裝案件
                  <ArrowRight size={16} />
                </Link>
                <Link href="/orders/track" className="button-secondary">
                  追蹤既有案件
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { label: "付款前先知道", value: "報價拆明細" },
                  { label: "只賣真時段", value: "依產能排程" },
                  { label: "現場追加有憑據", value: "變更單確認" },
                ].map((item) => (
                  <div key={item.label} className="metric-card">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--page-muted)]">{item.label}</p>
                    <p className="mt-2 text-lg font-bold text-[var(--navy)]">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="surface-dark card-stack relative overflow-hidden">
              <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-[rgba(229,177,93,0.14)] blur-2xl" />
              <div className="space-y-5">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/55">Current Focus</p>
                  <h2 className="mt-2 text-3xl font-black text-white">冷氣安裝第一階段</h2>
                </div>
                <div className="grid gap-3">
                  {[
                    { icon: FileSearch2, title: "預檢先行", desc: "樓層、動線、孔位、室內外機條件先收斂" },
                    { icon: ShieldCheck, title: "風險分流", desc: "標準安裝、需人工覆核、需先場勘明確切開" },
                    { icon: CalendarRange, title: "時段承諾", desc: "依地區、技師與容量顯示真正可選時段" },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                        <Icon size={18} />
                      </div>
                      <h3 className="font-semibold text-white">{title}</h3>
                      <p className="mt-1 text-sm leading-6 text-white/65">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block pt-8">
        <div className="page-wrap">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">Service Catalog</span>
              <h2 className="headline-lg mt-3">核心服務場景</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[var(--page-muted)] sm:text-base">
              整站視覺先聚焦「安裝服務」，其他維修與清洗入口保留但不搶主軸。
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map(({ slug, label, icon: Icon, desc }) => (
              <Link key={slug} href={`/services/${slug}`} className="feature-card group">
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[rgba(24,56,71,0.08)] text-[var(--navy)]">
                    <Icon size={28} />
                  </div>
                  <span className="rounded-full border border-[rgba(24,56,71,0.08)] px-3 py-1 text-xs font-semibold text-[var(--page-muted)]">
                    {slug === "ac-install" ? "Priority" : "Next"}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-[var(--navy)]">{label}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--page-muted)]">{desc}</p>
                <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--copper)]">
                  查看服務流程
                  <ArrowRight size={15} />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="page-wrap">
          <div className="surface-panel card-stack">
            <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="eyebrow">From Lead To Install</span>
                <h2 className="headline-lg mt-3">四步把不透明的安裝流程拆開。</h2>
              </div>
              <p className="max-w-xl text-sm leading-7 text-[var(--page-muted)] sm:text-base">
                UI 用清楚的節點與工程感標示，讓使用者知道現在走到哪一步，也讓通路可以對應後台作業節奏。
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                { step: "01", title: "預檢問卷", desc: "先把地址、樓層、安裝條件與風險收齊" },
                { step: "02", title: "透明報價", desc: "標準安裝、配件、可能追加條件分開說明" },
                { step: "03", title: "承諾排程", desc: "只顯示該區域與技師容量允許的時段" },
                { step: "04", title: "到府施工", desc: "現場如有變更，先開單後施工，避免爭議" },
              ].map(({ step, title, desc }) => (
                <div key={step} className="rounded-[24px] border border-[rgba(24,56,71,0.08)] bg-white/70 p-5">
                  <p className="text-sm font-black tracking-[0.18em] text-[var(--copper)]">{step}</p>
                  <h3 className="mt-4 text-xl font-bold text-[var(--navy)]">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--page-muted)]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
