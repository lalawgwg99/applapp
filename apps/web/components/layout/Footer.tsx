import Link from "next/link";
import { ArrowUpRight, Clock3, PhoneCall } from "lucide-react";

export default function Footer() {
  return (
    <footer className="px-4 pb-8 pt-16 sm:px-6">
      <div className="page-wrap">
        <div className="surface-dark rounded-[34px] px-6 py-8 sm:px-8 sm:py-10">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="space-y-4">
              <span className="eyebrow bg-white/10 text-white">Delivery + Install + Support</span>
              <h2 className="headline-lg max-w-2xl text-white">把家電銷售、到府安裝、追加工程與售後追蹤放進同一條服務鏈。</h2>
              <p className="max-w-2xl text-sm leading-7 text-white/72 sm:text-base">
                專注冷氣、冰箱、洗衣機與電視。前台讓使用者先看懂風險與報價，後台讓營運與技師對齊同一筆案件資訊。
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/service-requests/new" className="button-primary gap-2">
                  建立新案件
                  <ArrowUpRight size={16} />
                </Link>
                <Link href="/orders/track" className="button-secondary border-white/15 bg-white/10 text-white">
                  查詢進度
                </Link>
              </div>
            </div>
            <div className="grid gap-3 text-sm text-white/80">
              <div className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                <p className="mb-2 flex items-center gap-2 font-semibold text-white">
                  <PhoneCall size={16} />
                  客服專線
                </p>
                <p>0800-000-000</p>
                <p className="text-white/60">服務與報價問題由營運團隊即時接手</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                <p className="mb-2 flex items-center gap-2 font-semibold text-white">
                  <Clock3 size={16} />
                  服務時間
                </p>
                <p>週一至週六 09:00 - 18:00</p>
                <p className="text-white/60">北北桃冷氣安裝案件優先處理</p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Install OS Appliance Service Platform</p>
            <p>服務範圍：冷氣・冰箱・洗衣機・電視</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
