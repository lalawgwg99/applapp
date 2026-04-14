import { prisma } from "@repo/db";
import { ArrowRight, CalendarClock, ClipboardCheck, Gauge, Sparkles, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getCategoryLabel, getRequestStatusMeta } from "@/lib/request-status";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [totalOrders, pendingReview, quoted, assigned, scheduledToday, categoryGroups, recentRequests] = await Promise.all([
    prisma.serviceRequest.count(),
    prisma.serviceRequest.count({ where: { status: "UNDER_REVIEW" } }),
    prisma.serviceRequest.count({ where: { status: "QUOTED" } }),
    prisma.serviceRequest.count({ where: { status: "DISPATCHED" } }),
    prisma.workOrder.count({
      where: {
        scheduledDate: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(24, 0, 0, 0)),
        },
      },
    }),
    prisma.serviceRequest.groupBy({
      by: ["category"],
      _count: { _all: true },
      orderBy: { _count: { category: "desc" } },
    }),
    prisma.serviceRequest.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true } },
        items: { take: 1, include: { productSku: { select: { name: true } } } },
      },
    }),
  ]);

  const stats = [
    { label: "總案件數", value: totalOrders, href: "/orders", icon: Gauge, tone: "所有進件與進行中案件" },
    { label: "待審核", value: pendingReview, href: "/orders?status=UNDER_REVIEW", icon: TriangleAlert, tone: "需要人工確認風險與資料" },
    { label: "待確認報價", value: quoted, href: "/orders?status=QUOTED", icon: ClipboardCheck, tone: "客戶尚未排程或接受報價" },
    { label: "今日工單", value: scheduledToday + assigned, href: "/orders?status=DISPATCHED", icon: CalendarClock, tone: "包含今日排程與已派工案件" },
  ];

  const queueItems = [
    {
      title: "人工審核佇列",
      value: pendingReview,
      href: "/orders?status=UNDER_REVIEW",
      description: "預檢資料、樓層搬運與安裝風險待確認。",
    },
    {
      title: "報價待轉單",
      value: quoted,
      href: "/orders?status=QUOTED",
      description: "已送報價但尚未進入排程或派工。",
    },
    {
      title: "待派工案件",
      value: assigned,
      href: "/orders?status=DISPATCHED",
      description: "已建立工單，需確認技師接案與時段。",
    },
  ];

  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-white/64">
              <Sparkles size={14} />
              Operations Overview
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
              安裝營運不該被表單、電話與派工斷點拖慢。
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/68 sm:text-base">
              這裡集中查看案件量、報價瓶頸與今日派工，讓冷氣、冰箱、洗衣機、電視安裝流程維持同一套節奏。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {queueItems.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4 transition hover:bg-white/10"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/44">{item.title}</p>
                <p className="mt-3 text-3xl font-black text-white">{item.value}</p>
                <p className="mt-2 text-sm leading-6 text-white/58">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, href, icon: Icon, tone }) => (
          <Link key={label} href={href} className="admin-kpi-card transition hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="admin-stat-label">{label}</span>
              <span className="rounded-2xl bg-[rgba(199,102,63,0.12)] p-3 text-[var(--admin-accent)]">
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-5 text-4xl font-black tracking-tight text-[var(--admin-ink)]">{value}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--admin-muted)]">{tone}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="admin-panel rounded-[30px] p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="admin-stat-label">Recent Requests</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">最新進件動態</h2>
            </div>
            <Link href="/orders" className="admin-button-secondary gap-2">
              查看全部
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-6 space-y-3">
            {recentRequests.map((request) => {
              const statusMeta = getRequestStatusMeta(request.status);

              return (
                <Link
                  key={request.id}
                  href={`/orders/${request.id}`}
                  className="flex flex-col gap-3 rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/70 px-4 py-4 transition hover:-translate-y-0.5 hover:border-[rgba(199,102,63,0.24)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-mono text-xs text-[var(--admin-muted)]">{request.requestNo}</p>
                      <span className={`admin-status-pill ${statusMeta.className}`}>{statusMeta.label}</span>
                    </div>
                    <p className="mt-2 text-lg font-bold text-[var(--admin-ink)]">
                      {request.items[0]?.productSku.name ?? getCategoryLabel(request.category)}
                    </p>
                    <p className="mt-1 text-sm text-[var(--admin-muted)]">
                      {request.customer.name} ・ {getCategoryLabel(request.category)}
                    </p>
                  </div>

                  <div className="text-sm text-[var(--admin-muted)] sm:text-right">
                    <p>{format(request.createdAt, "MM/dd HH:mm")}</p>
                    <p className="mt-1">建立時間</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="admin-panel rounded-[30px] p-6">
            <p className="admin-stat-label">Category Mix</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">品類分布</h2>
            <div className="mt-6 space-y-4">
              {categoryGroups.map((group) => {
                const ratio = totalOrders === 0 ? 0 : Math.round((group._count._all / totalOrders) * 100);

                return (
                  <div key={group.category}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[var(--admin-ink)]">{getCategoryLabel(group.category)}</span>
                      <span className="text-[var(--admin-muted)]">
                        {group._count._all} 件 / {ratio}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-[rgba(16,32,44,0.08)]">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${ratio}%`,
                          background: "linear-gradient(90deg, var(--admin-accent), var(--admin-mint))",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-panel rounded-[30px] p-6">
            <p className="admin-stat-label">Workflow Hint</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">建議處理順序</h2>
            <ol className="mt-6 space-y-4 text-sm leading-7 text-[var(--admin-muted)]">
              <li className="rounded-[20px] bg-[rgba(16,32,44,0.04)] px-4 py-4">
                1. 先清掉 <span className="font-semibold text-[var(--admin-ink)]">審核中</span> 案件，避免報價產出延遲。
              </li>
              <li className="rounded-[20px] bg-[rgba(16,32,44,0.04)] px-4 py-4">
                2. 將 <span className="font-semibold text-[var(--admin-ink)]">已報價</span> 案件轉成排程或補件。
              </li>
              <li className="rounded-[20px] bg-[rgba(16,32,44,0.04)] px-4 py-4">
                3. 對 <span className="font-semibold text-[var(--admin-ink)]">已派工</span> 與今日工單做最後確認。
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
