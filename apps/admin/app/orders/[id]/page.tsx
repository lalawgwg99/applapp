import { prisma } from "@repo/db";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { AlertTriangle, Clock3, FileStack, MapPin, Package2, Phone, ShieldCheck, Truck } from "lucide-react";
import OrderActions from "@/components/orders/OrderActions";
import {
  getCategoryLabel,
  getQuoteStatusLabel,
  getRequestStatusMeta,
  getRiskLevelLabel,
  getWorkOrderStatusLabel,
} from "@/lib/request-status";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const request = await prisma.serviceRequest.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      address: true,
      items: { include: { productSku: true } },
      siteSurvey: { include: { answers: true } },
      riskAssessments: { orderBy: { version: "desc" }, take: 1 },
      quotes: { include: { lineItems: { orderBy: { sortOrder: "asc" } }, createdBy: true }, orderBy: { version: "desc" } },
      workOrders: {
        include: {
          assignments: { include: { technician: true } },
          changeOrders: { include: { lineItems: true } },
          completionReports: true,
        },
        orderBy: { createdAt: "desc" },
      },
      recycleCases: true,
      subsidyCases: true,
      afterSalesTickets: true,
    },
  });

  if (!request) notFound();

  const latestRisk = request.riskAssessments[0] ?? null;
  const latestWorkOrder = request.workOrders[0] ?? null;
  const latestAssignment = latestWorkOrder?.assignments[0] ?? null;
  const statusMeta = getRequestStatusMeta(request.status);

  const preferredDateText = request.preferredDate ? format(request.preferredDate, "yyyy/MM/dd HH:mm") : "尚未指定";
  const fullAddress = `${request.address.city}${request.address.district}${request.address.line1}${request.address.line2 ?? ""}`;

  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`admin-status-pill ${statusMeta.className}`}>{statusMeta.label}</span>
              <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1 font-mono text-xs text-white/62">
                {request.requestNo}
              </span>
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
              {request.items[0]?.productSku.name ?? getCategoryLabel(request.category)}
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/68 sm:text-base">
              這筆案件目前處於 {statusMeta.label}。後台需要同步掌握預檢、報價、排程與技師進度，避免同一案件分散在多個窗口。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">客戶</p>
              <p className="mt-3 text-lg font-bold text-white">{request.customer.name}</p>
              <p className="mt-1 text-sm text-white/56">{request.contactPhone}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">預約偏好</p>
              <p className="mt-3 text-lg font-bold text-white">{preferredDateText}</p>
              <p className="mt-1 text-sm text-white/56">{request.preferredNote ?? "無特別備註"}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">附帶流程</p>
              <p className="mt-3 text-lg font-bold text-white">
                {request.requiresRecycle ? "含回收" : "無回收"} / {request.requiresSubsidy ? "含補助" : "無補助"}
              </p>
              <p className="mt-1 text-sm text-white/56">售後票券 {request.afterSalesTickets.length} 件</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(199,102,63,0.12)] p-3 text-[var(--admin-accent)]">
                <Package2 size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Request Snapshot</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">案件基本資訊</h2>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">品類</p>
                <p className="mt-3 text-lg font-bold text-[var(--admin-ink)]">{getCategoryLabel(request.category)}</p>
              </div>
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">建立時間</p>
                <p className="mt-3 text-lg font-bold text-[var(--admin-ink)]">{format(request.createdAt, "yyyy/MM/dd HH:mm")}</p>
              </div>
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">來源</p>
                <p className="mt-3 text-lg font-bold text-[var(--admin-ink)]">{request.sourceChannel ?? "未註記來源"}</p>
              </div>
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">聯絡窗口</p>
                <p className="mt-3 text-lg font-bold text-[var(--admin-ink)]">{request.contactName}</p>
              </div>
            </div>
          </div>

          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(158,216,203,0.2)] p-3 text-[var(--admin-ink)]">
                <Phone size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Customer</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">客戶與地址</h2>
              </div>
            </div>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex flex-col gap-2 rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4 sm:flex-row sm:items-center">
                <dt className="w-24 font-semibold text-[var(--admin-muted)]">客戶姓名</dt>
                <dd className="text-base font-semibold text-[var(--admin-ink)]">{request.customer.name}</dd>
              </div>
              <div className="flex flex-col gap-2 rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4 sm:flex-row sm:items-center">
                <dt className="w-24 font-semibold text-[var(--admin-muted)]">聯絡電話</dt>
                <dd className="text-base font-semibold text-[var(--admin-ink)]">{request.customer.phone}</dd>
              </div>
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <dt className="flex items-center gap-2 font-semibold text-[var(--admin-muted)]">
                  <MapPin size={16} />
                  安裝地址
                </dt>
                <dd className="mt-3 text-base font-semibold leading-7 text-[var(--admin-ink)]">{fullAddress}</dd>
                <p className="mt-2 text-sm text-[var(--admin-muted)]">
                  樓層 {request.address.floor ?? "未填"} ・ 電梯 {request.address.hasElevator === null ? "未填" : request.address.hasElevator ? "有" : "無"} ・ 建物型態 {request.address.buildingType ?? "未填"}
                </p>
              </div>
            </dl>
          </div>

          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(16,32,44,0.08)] p-3 text-[var(--admin-ink)]">
                <FileStack size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Survey</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">預檢問卷</h2>
              </div>
            </div>

            {request.siteSurvey ? (
              <div className="mt-6 space-y-3">
                {request.siteSurvey.answers.map((answer) => (
                  <div
                    key={answer.id}
                    className="grid gap-2 rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4 sm:grid-cols-[180px_1fr]"
                  >
                    <p className="text-sm font-semibold text-[var(--admin-muted)]">{answer.questionKey}</p>
                    <p className="text-sm leading-7 text-[var(--admin-ink)]">
                      {answer.valueText ??
                        (answer.valueNumber !== null ? answer.valueNumber : null) ??
                        (answer.valueBoolean !== null ? String(answer.valueBoolean) : null) ??
                        (answer.valueJson ? JSON.stringify(answer.valueJson) : "")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[24px] border border-dashed border-[rgba(16,32,44,0.16)] px-4 py-8 text-center">
                <p className="text-base font-semibold text-[var(--admin-ink)]">尚未提交問卷</p>
                <p className="mt-2 text-sm text-[var(--admin-muted)]">若案件卡在人工確認，優先回頭補齊預檢資訊。</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(199,102,63,0.12)] p-3 text-[var(--admin-accent)]">
                <ShieldCheck size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Risk</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">風險評估</h2>
              </div>
            </div>

            {latestRisk ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">風險等級</p>
                  <p className="mt-3 text-xl font-bold text-[var(--admin-ink)]">{getRiskLevelLabel(latestRisk.level)}</p>
                </div>
                <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">結論</p>
                  <p className="mt-3 text-sm leading-7 text-[var(--admin-ink)]">{latestRisk.conclusion}</p>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-[24px] border border-dashed border-[rgba(16,32,44,0.16)] px-4 py-8 text-center">
                <AlertTriangle className="mx-auto text-[var(--admin-accent)]" size={24} />
                <p className="mt-3 text-base font-semibold text-[var(--admin-ink)]">尚未產生風險評估</p>
                <p className="mt-2 text-sm text-[var(--admin-muted)]">這代表案件還沒有被完整審視，暫時不應直接進入派工。</p>
              </div>
            )}
          </div>

          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(199,102,63,0.12)] p-3 text-[var(--admin-accent)]">
                <Clock3 size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Quotes</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">報價版本</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {request.quotes.map((quote) => (
                <div key={quote.id} className="rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/76 px-4 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--admin-ink)]">
                        {quote.quoteNo} / v{quote.version}
                      </p>
                      <p className="mt-1 text-sm text-[var(--admin-muted)]">
                        {getQuoteStatusLabel(quote.status)} ・ 建立者 {quote.createdBy.name}
                      </p>
                    </div>
                    <p className="text-lg font-black text-[var(--admin-ink)]">
                      NT$ {quote.grandTotalAmount.toLocaleString("zh-TW")}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2">
                    {quote.lineItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span className="text-[var(--admin-muted)]">{item.label}</span>
                        <span className="font-semibold text-[var(--admin-ink)]">NT$ {item.totalAmount.toLocaleString("zh-TW")}</span>
                      </div>
                    ))}
                  </div>

                  {quote.note && <p className="mt-4 text-sm leading-6 text-[var(--admin-muted)]">{quote.note}</p>}
                </div>
              ))}
              {request.quotes.length === 0 && (
                <div className="rounded-[24px] border border-dashed border-[rgba(16,32,44,0.16)] px-4 py-8 text-center">
                  <p className="text-base font-semibold text-[var(--admin-ink)]">尚無報價版本</p>
                  <p className="mt-2 text-sm text-[var(--admin-muted)]">可在下方操作區直接建立第一版報價。</p>
                </div>
              )}
            </div>
          </div>

          <div className="admin-panel rounded-[30px] p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[rgba(158,216,203,0.2)] p-3 text-[var(--admin-ink)]">
                <Truck size={18} />
              </span>
              <div>
                <p className="admin-stat-label">Dispatch</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">派工與延伸流程</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">最新工單</p>
                {latestWorkOrder ? (
                  <>
                    <p className="mt-3 text-lg font-bold text-[var(--admin-ink)]">{latestWorkOrder.workOrderNo}</p>
                    <p className="mt-1 text-sm text-[var(--admin-muted)]">
                      {getWorkOrderStatusLabel(latestWorkOrder.status)}
                      {latestWorkOrder.scheduledDate ? ` ・ ${format(latestWorkOrder.scheduledDate, "yyyy/MM/dd")}` : ""}
                    </p>
                    {latestAssignment && (
                      <p className="mt-2 text-sm leading-6 text-[var(--admin-ink)]">
                        指派技師 {latestAssignment.technician.name}（{latestAssignment.technician.phone}）
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-3 text-sm text-[var(--admin-muted)]">尚未建立工單或派工紀錄。</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">回收案件</p>
                  <p className="mt-3 text-2xl font-black text-[var(--admin-ink)]">{request.recycleCases.length}</p>
                </div>
                <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">補助案件</p>
                  <p className="mt-3 text-2xl font-black text-[var(--admin-ink)]">{request.subsidyCases.length}</p>
                </div>
                <div className="rounded-[22px] bg-[rgba(16,32,44,0.035)] px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">售後單</p>
                  <p className="mt-3 text-2xl font-black text-[var(--admin-ink)]">{request.afterSalesTickets.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <OrderActions request={request} />
    </div>
  );
}
