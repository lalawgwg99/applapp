import { prisma } from "@repo/db";
import { ArrowRight, Filter, MapPin, Package2, SearchCheck } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getCategoryLabel, getRequestStatusMeta } from "@/lib/request-status";

export const dynamic = "force-dynamic";

const FILTERS = [
  { value: "", label: "全部案件" },
  { value: "UNDER_REVIEW", label: "審核中" },
  { value: "NEEDS_MORE_INFO", label: "需補件" },
  { value: "QUOTED", label: "已報價" },
  { value: "QUOTE_ACCEPTED", label: "已接受報價" },
  { value: "DISPATCHED", label: "已派工" },
  { value: "COMPLETED", label: "已完成" },
] as const;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { status?: string; page?: string };
}) {
  const page = Number(searchParams.page || 1);
  const pageSize = 20;
  const selectedStatus = searchParams.status ?? "";

  const where = selectedStatus ? { status: selectedStatus as never } : {};

  const [orders, total, reviewCount, quotedCount, dispatchCount] = await Promise.all([
    prisma.serviceRequest.findMany({
      where,
      include: {
        customer: { select: { name: true, phone: true } },
        address: { select: { city: true, district: true } },
        items: { take: 1, include: { productSku: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.serviceRequest.count({ where }),
    prisma.serviceRequest.count({ where: { status: "UNDER_REVIEW" } }),
    prisma.serviceRequest.count({ where: { status: "QUOTED" } }),
    prisma.serviceRequest.count({ where: { status: "DISPATCHED" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-white/64">
              <Filter size={14} />
              Service Requests
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white">案件管理台</h1>
            <p className="mt-4 text-sm leading-7 text-white/68 sm:text-base">
              這裡處理進件、報價、補件與派工。清楚的篩選與批次節奏，比堆更多欄位更重要。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">審核中</p>
              <p className="mt-3 text-3xl font-black text-white">{reviewCount}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">已報價</p>
              <p className="mt-3 text-3xl font-black text-white">{quotedCount}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">已派工</p>
              <p className="mt-3 text-3xl font-black text-white">{dispatchCount}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel rounded-[30px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="admin-stat-label">Filters</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">案件篩選</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => {
              const isActive = selectedStatus === filter.value;
              const href = filter.value ? `/orders?status=${filter.value}` : "/orders";

              return (
                <Link
                  key={filter.label}
                  href={href}
                  className={isActive ? "admin-button" : "admin-button-secondary"}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-[rgba(16,32,44,0.03)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-sm text-[var(--admin-muted)]">
            <span className="rounded-2xl bg-white p-3 text-[var(--admin-accent)]">
              <SearchCheck size={18} />
            </span>
            <div>
              <p className="font-semibold text-[var(--admin-ink)]">目前顯示 {total} 筆案件</p>
              <p>頁碼 {page} / {totalPages}，建議先處理審核與報價卡住的案件。</p>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/78">
          <table className="admin-table min-w-[920px]">
            <thead>
              <tr>
                <th>案件編號</th>
                <th>客戶</th>
                <th>商品 / 服務</th>
                <th>地區</th>
                <th>狀態</th>
                <th>建立時間</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const statusMeta = getRequestStatusMeta(order.status);

                return (
                  <tr key={order.id}>
                    <td>
                      <p className="font-mono text-xs text-[var(--admin-muted)]">{order.requestNo}</p>
                      <p className="mt-2 text-sm font-semibold text-[var(--admin-ink)]">{getCategoryLabel(order.category)}</p>
                    </td>
                    <td>
                      <p className="font-semibold text-[var(--admin-ink)]">{order.customer.name}</p>
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">{order.customer.phone}</p>
                    </td>
                    <td>
                      <div className="flex items-start gap-3">
                        <span className="rounded-2xl bg-[rgba(158,216,203,0.18)] p-2 text-[var(--admin-ink)]">
                          <Package2 size={16} />
                        </span>
                        <div>
                          <p className="font-semibold text-[var(--admin-ink)]">
                            {order.items[0]?.productSku.name ?? "未指定商品"}
                          </p>
                          <p className="mt-1 text-xs text-[var(--admin-muted)]">
                            {order.items[0] ? "含配送與安裝需求" : "待補完整商品資訊"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-start gap-2 text-[var(--admin-muted)]">
                        <MapPin size={16} className="mt-0.5" />
                        <span>{order.address.city}{order.address.district}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`admin-status-pill ${statusMeta.className}`}>{statusMeta.label}</span>
                    </td>
                    <td>
                      <p className="text-sm text-[var(--admin-ink)]">{format(order.createdAt, "MM/dd HH:mm")}</p>
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">建立時間</p>
                    </td>
                    <td>
                      <Link href={`/orders/${order.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--admin-accent)]">
                        查看詳情
                        <ArrowRight size={15} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <p className="text-base font-semibold text-[var(--admin-ink)]">目前沒有符合條件的案件</p>
                    <p className="mt-2 text-sm text-[var(--admin-muted)]">調整狀態篩選，或返回全部案件查看最新進件。</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between text-sm text-[var(--admin-muted)]">
          <p>每頁 {pageSize} 筆，採建立時間倒序。</p>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={`/orders?${new URLSearchParams({
                  ...(selectedStatus ? { status: selectedStatus } : {}),
                  page: String(page - 1),
                }).toString()}`}
                className="admin-button-secondary"
              >
                上一頁
              </Link>
            ) : (
              <span className="admin-button-secondary pointer-events-none opacity-45">上一頁</span>
            )}
            {page < totalPages ? (
              <Link
                href={`/orders?${new URLSearchParams({
                  ...(selectedStatus ? { status: selectedStatus } : {}),
                  page: String(page + 1),
                }).toString()}`}
                className="admin-button-secondary"
              >
                下一頁
              </Link>
            ) : (
              <span className="admin-button-secondary pointer-events-none opacity-45">下一頁</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
