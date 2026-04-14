import Link from "next/link";
import { AirVent, ArrowRight, Refrigerator, Tv, Waves, Wind } from "lucide-react";

const services = [
  { slug: "ac-install", label: "冷氣安裝", icon: AirVent, desc: "分離式、窗型、變頻冷氣安裝與移機" },
  { slug: "ac-repair", label: "冷氣維修", icon: AirVent, desc: "不冷、漏水、異音、遙控器故障" },
  { slug: "ac-clean", label: "冷氣清洗", icon: Wind, desc: "深層清洗除菌，提升冷房效能" },
  { slug: "fridge-repair", label: "冰箱維修", icon: Refrigerator, desc: "不冷、結冰、壓縮機、門封條更換" },
  { slug: "washer-repair", label: "洗衣機維修", icon: Waves, desc: "不脫水、漏水、異音、面板故障" },
  { slug: "tv-repair", label: "電視維修", icon: Tv, desc: "無畫面、花屏、背光、音效問題" },
];

export default function ServicesPage() {
  return (
    <div className="section-block">
      <div className="page-wrap">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Service Portfolio</span>
            <h1 className="headline-lg mt-3">家電服務入口</h1>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--page-muted)] sm:text-base">
            前台設計先以安裝服務為核心。維修與清洗入口保留，讓未來擴線時不需要重做資訊架構。
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map(({ slug, label, icon: Icon, desc }) => (
            <Link key={slug} href={`/services/${slug}`} className="feature-card group">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[20px] bg-[rgba(24,56,71,0.08)] text-[var(--navy)]">
                <Icon size={28} />
              </div>
              <h2 className="text-2xl font-bold text-[var(--navy)]">{label}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--page-muted)]">{desc}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--copper)]">
                進入服務頁
                <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
