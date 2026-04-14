"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ClipboardSignature, Sparkles, UserRoundPlus } from "lucide-react";
import type { ServiceRequest, Quote, QuoteLineItem, StaffUser, WorkOrder, WorkAssignment, Technician, ProductSku, ServiceRequestItem } from "@repo/db";
import { getRequestStatusMeta } from "@/lib/request-status";

type FullRequest = ServiceRequest & {
  items: Array<ServiceRequestItem & { productSku: ProductSku }>;
  quotes: Array<Quote & { lineItems: QuoteLineItem[]; createdBy: StaffUser }>;
  workOrders: Array<WorkOrder & { assignments: Array<WorkAssignment & { technician: Technician }> }>;
};

export default function OrderActions({ request }: { request: FullRequest }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusMeta = getRequestStatusMeta(request.status);

  const availableActions = useMemo((): string[] => {
    const actions: string[] = [];

    if (request.status === "DRAFT") actions.push("開始審核");
    if (request.status === "UNDER_REVIEW" || request.status === "NEEDS_MORE_INFO") actions.push("建立報價");
    if (request.status === "QUOTED") actions.push("確認報價並進入排程");
    if (request.status === "QUOTE_ACCEPTED" || request.status === "SCHEDULED" || request.status === "QUOTED") actions.push("指派技師");
    if (request.status === "DISPATCHED") actions.push("標記技師已到場");
    if (request.status === "ON_SITE") actions.push("標記安裝完成");
    if (request.status === "INSTALLED") actions.push("結案");

    return actions;
  }, [request.status]);

  const runRequest = async (input: RequestInfo | URL, init: RequestInit): Promise<void> => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(input, init);
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(payload?.error?.message ?? "操作失敗，請稍後再試。");
      }
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "操作失敗，請稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status: string) => {
    await runRequest(`/api/admin/service-requests/${request.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const submitQuote = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await runRequest(`/api/admin/service-requests/${request.id}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        totalAmount: Number(fd.get("totalAmount")),
        note: fd.get("note"),
      }),
    });
  };

  const assignTechnician = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await runRequest(`/api/admin/service-requests/${request.id}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ technicianId: fd.get("technicianId") }),
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="admin-panel-dark rounded-[30px] p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl border border-white/10 bg-white/8 p-3 text-white">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/44">Action Center</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white">操作指令區</h2>
          </div>
        </div>

        <div className="mt-6 rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
          <p className="text-sm text-white/58">目前狀態</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className={`admin-status-pill ${statusMeta.className}`}>{statusMeta.label}</span>
            <span className="text-sm text-white/60">{availableActions.length} 個建議動作可執行</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {request.status === "DRAFT" && (
            <button
              onClick={() => updateStatus("UNDER_REVIEW")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              開始審核
            </button>
          )}
          {(request.status === "UNDER_REVIEW" || request.status === "NEEDS_MORE_INFO") && (
            <button
              onClick={() => updateStatus("NEEDS_MORE_INFO")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              要求補件
            </button>
          )}
          {request.status === "QUOTED" && (
            <button
              onClick={() => updateStatus("QUOTE_ACCEPTED")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              標記為已接受報價
            </button>
          )}
          {request.status === "DISPATCHED" && (
            <button
              onClick={() => updateStatus("ON_SITE")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              標記技師已到場
            </button>
          )}
          {request.status === "ON_SITE" && (
            <button
              onClick={() => updateStatus("INSTALLED")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              標記安裝完成
            </button>
          )}
          {request.status === "INSTALLED" && (
            <button
              onClick={() => updateStatus("COMPLETED")}
              disabled={loading}
              className="admin-button-ghost disabled:opacity-50"
            >
              結案
            </button>
          )}
          <button
            onClick={() => updateStatus("CANCELLED")}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/14 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 disabled:opacity-50"
          >
            取消案件
          </button>
        </div>

        <div className="mt-6 rounded-[24px] border border-white/8 bg-black/16 px-4 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/38">Ops Notes</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-white/62">
            <li>報價與派工是兩個節點，沒有接受報價不應直接進入現場。</li>
            <li>需要補件時應優先回到客戶資料與預檢問卷，而不是硬派工。</li>
          </ul>
        </div>

        {errorMessage && (
          <div className="mt-5 rounded-[20px] border border-rose-400/30 bg-rose-500/14 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        )}
      </div>

      <div className="space-y-6">
        {(request.status === "UNDER_REVIEW" || request.status === "NEEDS_MORE_INFO") && (
          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(199,102,63,0.12)] p-3 text-[var(--admin-accent)]">
                <ClipboardSignature size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Quote Builder</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">建立報價</h2>
              </div>
            </div>

            <form onSubmit={submitQuote} className="mt-6 grid gap-4 md:grid-cols-[180px_1fr_auto] md:items-end">
              <div>
                <label htmlFor="totalAmount" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
                  報價金額（元）
                </label>
                <input id="totalAmount" name="totalAmount" type="number" required className="admin-input" />
              </div>
              <div>
                <label htmlFor="note" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
                  備註
                </label>
                <input id="note" name="note" type="text" className="admin-input" placeholder="例如含舊機拆除、搬運樓層費用" />
              </div>
              <button type="submit" disabled={loading} className="admin-button gap-2 disabled:opacity-50">
                送出報價
                <ArrowRight size={15} />
              </button>
            </form>
          </div>
        )}

        {(request.status === "QUOTE_ACCEPTED" || request.status === "SCHEDULED" || request.status === "QUOTED") && (
          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(158,216,203,0.2)] p-3 text-[var(--admin-ink)]">
                <UserRoundPlus size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Dispatch Setup</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">指派技師</h2>
              </div>
            </div>

            <form onSubmit={assignTechnician} className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <label htmlFor="technicianId" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
                  技師 ID
                </label>
                <input
                  id="technicianId"
                  name="technicianId"
                  type="text"
                  required
                  placeholder="輸入技師 ID"
                  className="admin-input"
                />
              </div>
              <button type="submit" disabled={loading} className="admin-button gap-2 disabled:opacity-50">
                建立派工
                <ArrowRight size={15} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
