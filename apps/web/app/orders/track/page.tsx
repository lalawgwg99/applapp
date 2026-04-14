"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  SUBMITTED: "已送出",
  UNDER_REVIEW: "審核中",
  NEEDS_MORE_INFO: "需補件",
  QUOTED: "已報價",
  QUOTE_ACCEPTED: "報價已接受",
  SCHEDULED: "已預約",
  DISPATCHED: "已派工",
  ON_SITE: "技師到場",
  INSTALLED: "已安裝",
  RECYCLE_IN_PROGRESS: "回收處理中",
  SUBSIDY_IN_PROGRESS: "補助處理中",
  COMPLETED: "已完成",
  AFTER_SALES: "售後處理中",
  CANCELLED: "已取消",
};

type TrackResponse = {
  orderNo: string;
  status: string;
  serviceType: string;
  city: string;
  district: string;
  preferredDate: string | null;
  quote: { grandTotalAmount: number; note?: string | null } | null;
  technician: { name: string } | null;
  supplementNote: string | null;
};

type ApiErrorResponse = {
  error: {
    message: string;
  };
};

function TrackForm() {
  const searchParams = useSearchParams();
  const [orderNo, setOrderNo] = useState(searchParams.get("orderNo") || "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResponse | null>(null);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/orders/track?orderNo=${orderNo}&phone=${phone}`);
      const data = (await res.json()) as TrackResponse | ApiErrorResponse;
      if (res.ok) setResult(data as TrackResponse);
      else setError((data as ApiErrorResponse).error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-block">
      <div className="page-wrap max-w-4xl">
        <div className="mb-8">
          <span className="eyebrow">Track Request</span>
          <h1 className="headline-lg mt-4">查詢訂單進度</h1>
          <p className="mt-3 text-sm leading-7 text-[var(--page-muted)] sm:text-base">
            用案件編號與手機號碼查詢目前狀態、初估報價與指派技師資訊。
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="surface-panel rounded-[28px] p-6">
            <h2 className="text-xl font-bold text-[var(--navy)]">輸入查詢條件</h2>
            <form onSubmit={handleSearch} className="mt-5 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[var(--navy)]">訂單編號</label>
                <input
                  type="text"
                  value={orderNo}
                  onChange={(e) => setOrderNo(e.target.value)}
                  placeholder="SR-20260414-1234"
                  className="input-shell"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[var(--navy)]">手機號碼</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xxxxxxxx"
                  className="input-shell"
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="button-primary w-full disabled:opacity-50">
                {loading ? "查詢中..." : "查詢"}
              </button>
            </form>
            {error && <div className="mt-4 rounded-2xl border border-[rgba(163,59,45,0.16)] bg-[rgba(163,59,45,0.08)] p-4 text-sm text-[var(--danger)]">{error}</div>}
          </div>

          <div className="surface-panel rounded-[28px] p-6">
            <h2 className="text-xl font-bold text-[var(--navy)]">案件摘要</h2>
            {!result && !error && (
              <p className="mt-6 text-sm leading-7 text-[var(--page-muted)]">送出查詢後，這裡會顯示報價、案件狀態與目前指派資訊。</p>
            )}
            {result && (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-sm text-[var(--page-muted)]">{result.orderNo}</span>
                  <span className="pill-status">{STATUS_LABEL[result.status] || result.status}</span>
                </div>
                <div className="grid gap-3">
                  <div className="rounded-[22px] bg-white/70 p-4 text-sm">
                    <p className="text-[var(--page-muted)]">服務項目</p>
                    <p className="mt-1 font-semibold text-[var(--navy)]">{result.serviceType}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/70 p-4 text-sm">
                    <p className="text-[var(--page-muted)]">服務地址</p>
                    <p className="mt-1 font-semibold text-[var(--navy)]">{result.city}{result.district}</p>
                  </div>
                  {result.quote && (
                    <div className="surface-dark rounded-[22px] p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/55">Quote</p>
                      <p className="mt-2 text-2xl font-black text-white">NT$ {result.quote.grandTotalAmount.toLocaleString("zh-TW")}</p>
                      {result.quote.note && <p className="mt-2 text-sm text-white/70">{result.quote.note}</p>}
                    </div>
                  )}
                  {result.technician && (
                    <div className="rounded-[22px] bg-white/70 p-4 text-sm">
                      <p className="text-[var(--page-muted)]">負責技師</p>
                      <p className="mt-1 font-semibold text-[var(--navy)]">{result.technician.name}</p>
                    </div>
                  )}
                  {result.supplementNote && (
                    <div className="rounded-[22px] border border-[rgba(229,177,93,0.24)] bg-[rgba(229,177,93,0.14)] p-4 text-sm text-[var(--navy)]">
                      <p className="font-semibold">需補件</p>
                      <p className="mt-1">{result.supplementNote}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense>
      <TrackForm />
    </Suspense>
  );
}
