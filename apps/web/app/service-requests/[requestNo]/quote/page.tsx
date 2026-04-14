"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type QuoteLineItem = {
  id: string;
  label: string;
  quantity: number;
  unitAmount: number;
  totalAmount: number;
};

type QuotePayload = {
  requestNo: string;
  status: string;
  quote: {
    id: string;
    quoteNo: string;
    validUntil: string | null;
    note: string | null;
    grandTotalAmount: number;
    lineItems: QuoteLineItem[];
  } | null;
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  UNDER_REVIEW: "審核中",
  QUOTED: "已報價",
  QUOTE_ACCEPTED: "已接受報價",
  SCHEDULED: "已預約",
};

export default function QuotePage({ params }: { params: { requestNo: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<QuotePayload | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch(`/api/service-requests/${params.requestNo}/quotes/latest`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json?.error?.message || "讀取報價失敗");
          return;
        }
        setData(json);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [params.requestNo]);

  const acceptQuote = async () => {
    setAccepting(true);
    try {
      const res = await fetch(`/api/service-requests/${params.requestNo}/quote-acceptance`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "接受報價失敗");
        return;
      }
      router.push(`/service-requests/${params.requestNo}/schedule`);
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return <div className="page-wrap py-16 text-[var(--page-muted)]">讀取報價中...</div>;
  }

  if (error || !data) {
    return <div className="page-wrap py-16 text-[var(--danger)]">{error || "查無資料"}</div>;
  }

  return (
    <div className="section-block">
      <div className="page-wrap max-w-4xl">
        <div className="mb-8">
          <span className="eyebrow">Quote Review</span>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="headline-lg">初估報價</h1>
              <p className="mt-2 text-sm leading-7 text-[var(--page-muted)]">案件編號：{data.requestNo}</p>
            </div>
            <span className="pill-status">{STATUS_LABEL[data.status] ?? data.status}</span>
          </div>
        </div>

        <div className="surface-panel rounded-[30px] p-6 sm:p-8">
          {data.quote ? (
            <>
              <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
                <div className="rounded-[26px] border border-[rgba(24,56,71,0.08)] bg-white/70 p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--page-muted)]">Quote Breakdown</p>
                  <div className="mt-5 space-y-3">
                    {data.quote.lineItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-2xl bg-[rgba(244,239,232,0.8)] px-4 py-3 text-sm">
                        <span className="text-[var(--navy)]">{item.label} x {item.quantity}</span>
                        <span className="font-semibold text-[var(--navy)]">NT$ {item.totalAmount.toLocaleString("zh-TW")}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="surface-dark rounded-[26px] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-white/55">Grand Total</p>
                  <p className="mt-4 text-4xl font-black text-white">NT$ {data.quote.grandTotalAmount.toLocaleString("zh-TW")}</p>
                  {data.quote.note && <p className="mt-4 text-sm leading-7 text-white/68">{data.quote.note}</p>}
                  {data.quote.validUntil && (
                    <p className="mt-3 text-xs text-white/55">有效期限：{new Date(data.quote.validUntil).toLocaleString("zh-TW")}</p>
                  )}
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button onClick={acceptQuote} disabled={accepting} className="button-primary disabled:opacity-50">
                  {accepting ? "處理中..." : "接受報價並選擇時段"}
                </button>
                <Link href={`/orders/track?orderNo=${data.requestNo}`} className="button-secondary">
                  稍後再決定，先看進度
                </Link>
              </div>
            </>
          ) : (
            <p className="text-[var(--page-muted)]">目前尚未有報價，請稍後再試。</p>
          )}
        </div>
      </div>
    </div>
  );
}
