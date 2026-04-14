import Link from "next/link";

export default function NewServiceRequestPage() {
  return (
    <div className="section-block">
      <div className="page-wrap">
        <div className="surface-panel card-stack">
          <span className="eyebrow">Start A Request</span>
          <h1 className="headline-lg mt-4">先選擇服務入口，再進入預檢與報價流程。</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--page-muted)] sm:text-base">
            目前先把冷氣安裝做完整。其他家電會沿用同一套視覺系統、問卷框架與排程結構，所以現在的畫面不是一次性頁面。
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Link href="/services/ac-install" className="surface-dark rounded-[28px] p-7 transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-[0.22em] text-white/55">Priority Flow</p>
              <h2 className="mt-3 text-3xl font-black text-white">冷氣安裝預檢</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                填寫安裝環境、樓層與動線，系統先建立案件並產出第一版初估報價。
              </p>
              <span className="mt-8 inline-flex text-sm font-semibold text-white">開始建立 →</span>
            </Link>
            <div className="feature-card opacity-85">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--page-muted)]">Queued Next</p>
              <h2 className="mt-3 text-3xl font-black text-[var(--navy)]">冰箱 / 洗衣機 / 電視</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--page-muted)]">
                接下來只需要補上品類規則與特定問卷，就能沿用目前的資訊架構與視覺層。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
