import { prisma } from "@repo/db";
import { format } from "date-fns";
import { AlertTriangle, Filter, Mail, Phone, Search, Users } from "lucide-react";
import { getCategoryLabel, getRequestStatusMeta } from "@/lib/request-status";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  segment?: string;
};

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const keyword = (searchParams.q ?? "").trim();
  const segment = searchParams.segment ?? "all";

  const now = new Date();
  const days90Ago = new Date(now);
  days90Ago.setDate(now.getDate() - 90);

  const where = {
    ...(keyword
      ? {
          OR: [
            { name: { contains: keyword } },
            { phone: { contains: keyword } },
            { email: { contains: keyword } },
            { lineUserId: { contains: keyword } },
          ],
        }
      : {}),
  };

  const [customers, totalCustomers, activeCustomerGroups, totalAfterSalesOpen] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        serviceRequests: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            requestNo: true,
            status: true,
            category: true,
            createdAt: true,
            afterSalesTickets: {
              select: { id: true, status: true, ticketNo: true },
            },
          },
          take: 8,
        },
        _count: { select: { serviceRequests: true } },
      },
    }),
    prisma.customer.count({ where }),
    prisma.serviceRequest.groupBy({
      by: ["customerId"],
      where: { createdAt: { gte: days90Ago } },
    }),
    prisma.afterSalesTicket.count({ where: { status: { in: ["OPEN", "TRIAGING", "SCHEDULED"] } } }),
  ]);

  const computedCustomers = customers.map((customer) => {
    const totalAfterSales = customer.serviceRequests.reduce(
      (sum, request) => sum + request.afterSalesTickets.length,
      0,
    );
    const openAfterSales = customer.serviceRequests.reduce(
      (sum, request) =>
        sum +
        request.afterSalesTickets.filter(
          (ticket) => ticket.status === "OPEN" || ticket.status === "TRIAGING" || ticket.status === "SCHEDULED",
        ).length,
      0,
    );
    const latestRequest = customer.serviceRequests[0] ?? null;
    return {
      ...customer,
      totalAfterSales,
      openAfterSales,
      latestRequest,
    };
  });

  const filteredCustomers = computedCustomers.filter((customer) => {
    if (segment === "vip") return customer._count.serviceRequests >= 3;
    if (segment === "aftersales") return customer.openAfterSales > 0;
    if (segment === "new") return customer._count.serviceRequests <= 1;
    return true;
  });

  const segmentCounts = {
    all: computedCustomers.length,
    vip: computedCustomers.filter((item) => item._count.serviceRequests >= 3).length,
    aftersales: computedCustomers.filter((item) => item.openAfterSales > 0).length,
    new: computedCustomers.filter((item) => item._count.serviceRequests <= 1).length,
  };

  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-white/64">
              <Users size={14} />
              Customer Hub
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">會員管理</h1>
            <p className="mt-4 text-sm leading-7 text-white/68 sm:text-base">
              統一查看會員案件歷史、售後風險與近期互動，讓客服和營運在同一頁完成判斷。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">會員總數</p>
              <p className="mt-3 text-3xl font-black text-white">{totalCustomers}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">90 天活躍</p>
              <p className="mt-3 text-3xl font-black text-white">{activeCustomerGroups.length}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">未結售後單</p>
              <p className="mt-3 text-3xl font-black text-white">{totalAfterSalesOpen}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel rounded-[30px] p-5 sm:p-6">
        <form className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto_auto] lg:items-end">
          <div>
            <label htmlFor="q" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
              搜尋會員
            </label>
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-muted)]" />
              <input
                id="q"
                name="q"
                defaultValue={keyword}
                placeholder="姓名 / 手機 / Email / LINE ID"
                className="admin-input pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="segment" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
              客群
            </label>
            <div className="relative">
              <Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-muted)]" />
              <select id="segment" name="segment" defaultValue={segment} className="admin-input appearance-none pl-10">
                <option value="all">全部</option>
                <option value="vip">高價值（3+ 案件）</option>
                <option value="aftersales">售後關注</option>
                <option value="new">新客（0~1 案件）</option>
              </select>
            </div>
          </div>

          <button type="submit" className="admin-button">
            套用篩選
          </button>

          <div className="rounded-[18px] bg-[rgba(16,32,44,0.05)] px-4 py-2 text-sm text-[var(--admin-muted)]">
            顯示 {filteredCustomers.length} 位會員
          </div>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { key: "all", label: "全部", count: segmentCounts.all },
            { key: "vip", label: "高價值", count: segmentCounts.vip },
            { key: "aftersales", label: "售後關注", count: segmentCounts.aftersales },
            { key: "new", label: "新客", count: segmentCounts.new },
          ].map((item) => (
            <span key={item.key} className={`admin-status-pill ${segment === item.key ? "border-[var(--admin-accent)] bg-[rgba(199,102,63,0.12)] text-[var(--admin-accent)]" : "border-slate-200 bg-slate-100 text-slate-700"}`}>
              {item.label} {item.count}
            </span>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/78">
          <table className="admin-table min-w-[1040px]">
            <thead>
              <tr>
                <th>會員</th>
                <th>聯絡資訊</th>
                <th>案件量</th>
                <th>最新案件</th>
                <th>售後風險</th>
                <th>最後更新</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => {
                const latestRequest = customer.latestRequest;
                const latestStatus = latestRequest ? getRequestStatusMeta(latestRequest.status) : null;

                return (
                  <tr key={customer.id}>
                    <td>
                      <p className="text-sm font-bold text-[var(--admin-ink)]">{customer.name}</p>
                      <p className="mt-1 font-mono text-xs text-[var(--admin-muted)]">{customer.id}</p>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-sm text-[var(--admin-ink)]">
                        <Phone size={14} />
                        <span>{customer.phone}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[var(--admin-muted)]">
                        <Mail size={13} />
                        <span>{customer.email ?? "未填 email"}</span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">LINE: {customer.lineUserId ?? "未綁定"}</p>
                    </td>
                    <td>
                      <p className="text-sm font-semibold text-[var(--admin-ink)]">{customer._count.serviceRequests} 件</p>
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">
                        {customer._count.serviceRequests >= 3 ? "高價值客群" : "一般客群"}
                      </p>
                    </td>
                    <td>
                      {latestRequest ? (
                        <div className="space-y-1">
                          <p className="font-mono text-xs text-[var(--admin-muted)]">{latestRequest.requestNo}</p>
                          <p className="text-sm text-[var(--admin-ink)]">{getCategoryLabel(latestRequest.category)}</p>
                          <span className={`admin-status-pill ${latestStatus?.className}`}>{latestStatus?.label}</span>
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--admin-muted)]">尚無案件</p>
                      )}
                    </td>
                    <td>
                      {customer.openAfterSales > 0 ? (
                        <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                          <AlertTriangle size={15} />
                          <span>未結 {customer.openAfterSales} 單</span>
                        </div>
                      ) : (
                        <p className="text-sm text-emerald-700">無待處理</p>
                      )}
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">累計售後 {customer.totalAfterSales} 單</p>
                    </td>
                    <td className="text-sm text-[var(--admin-muted)]">{format(customer.updatedAt, "yyyy/MM/dd HH:mm")}</td>
                  </tr>
                );
              })}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <p className="text-base font-semibold text-[var(--admin-ink)]">查無會員資料</p>
                    <p className="mt-2 text-sm text-[var(--admin-muted)]">請調整關鍵字或客群篩選條件。</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
