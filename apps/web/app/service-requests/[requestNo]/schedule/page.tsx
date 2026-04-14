"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Slot = {
  id: string;
  date: string;
  startAt: string;
  endAt: string;
  remaining: number;
};

type SlotsPayload = {
  requestNo: string;
  slots: Slot[];
};

export default function SchedulePage({ params }: { params: { requestNo: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [payload, setPayload] = useState<SlotsPayload | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch(`/api/service-requests/${params.requestNo}/slots`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json?.error?.message || "無法取得時段");
          return;
        }
        setPayload(json);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [params.requestNo]);

  const groupedSlots = useMemo(() => {
    const slots = payload?.slots ?? [];
    return slots.reduce<Record<string, Slot[]>>((acc, slot) => {
      const key = new Date(slot.date).toLocaleDateString("zh-TW");
      acc[key] = acc[key] ?? [];
      acc[key].push(slot);
      return acc;
    }, {});
  }, [payload]);

  const submitBooking = async () => {
    if (!selectedSlotId) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/service-requests/${params.requestNo}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: selectedSlotId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "預約失敗");
        return;
      }
      router.push(`/orders/track?orderNo=${params.requestNo}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-wrap py-16 text-[var(--page-muted)]">讀取可預約時段中...</div>;
  if (error) return <div className="page-wrap py-16 text-[var(--danger)]">{error}</div>;

  return (
    <div className="section-block">
      <div className="page-wrap max-w-4xl">
        <div className="mb-8">
          <span className="eyebrow">Schedule Booking</span>
          <h1 className="headline-lg mt-4">選擇安裝時段</h1>
          <p className="mt-3 text-sm leading-7 text-[var(--page-muted)] sm:text-base">只顯示目前可承諾履約的時段，不再用人工回覆慢慢確認。</p>
        </div>

        <div className="space-y-6">
          {Object.entries(groupedSlots).map(([date, slots]) => (
            <div key={date} className="surface-panel rounded-[28px] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[var(--navy)]">{date}</h2>
                <span className="pill-status">{slots.length} 個時段</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {slots.map((slot) => (
                  <label key={slot.id} className="cursor-pointer rounded-[22px] border border-[rgba(24,56,71,0.08)] bg-white/70 p-4 transition hover:border-[rgba(199,102,63,0.32)]">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="slot"
                        value={slot.id}
                        onChange={() => setSelectedSlotId(slot.id)}
                        checked={selectedSlotId === slot.id}
                        className="mt-1 accent-[var(--copper)]"
                      />
                      <div>
                        <p className="text-base font-semibold text-[var(--navy)]">
                          {new Date(slot.startAt).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}
                          {" - "}
                          {new Date(slot.endAt).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                        <p className="mt-1 text-sm text-[var(--page-muted)]">剩餘名額 {slot.remaining}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <button onClick={submitBooking} disabled={!selectedSlotId || submitting} className="button-primary disabled:opacity-50">
            {submitting ? "預約中..." : "確認預約"}
          </button>
        </div>
      </div>
    </div>
  );
}
