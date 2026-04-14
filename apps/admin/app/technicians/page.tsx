import { prisma } from "@repo/db";
import { format } from "date-fns";
import { Filter, Phone, Search, ShieldCheck, Star, Wrench } from "lucide-react";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  active?: string;
};

const SERVICE_TYPE_LABEL: Record<string, string> = {
  INSTALL_ONLY: "純安裝",
  DELIVERY_INSTALL: "配送含安裝",
  UNINSTALL_REMOVAL: "拆舊回收",
  MAINTENANCE: "保養",
  REPAIR: "維修",
};

function getServiceTypeLabel(value: string): string {
  return SERVICE_TYPE_LABEL[value] ?? value.replaceAll("_", " ");
}

export default async function TechniciansPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const keyword = (searchParams.q ?? "").trim();
  const active = searchParams.active ?? "all";

  const now = new Date();
  const days30Ago = new Date(now);
  days30Ago.setDate(now.getDate() - 30);

  const where = {
    ...(active === "active" ? { isActive: true } : {}),
    ...(active === "inactive" ? { isActive: false } : {}),
    ...(keyword
      ? {
          OR: [
            { name: { contains: keyword } },
            { code: { contains: keyword } },
            { phone: { contains: keyword } },
          ],
        }
      : {}),
  };

  const [technicians, totalCount, activeCount, pendingAssignments] = await Promise.all([
    prisma.technician.findMany({
      where,
      orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
      include: {
        skills: { orderBy: { serviceType: "asc" } },
        zones: { include: { serviceZone: { select: { city: true, district: true, name: true } } } },
        assignments: {
          where: { createdAt: { gte: days30Ago } },
          select: { status: true },
        },
        _count: { select: { assignments: true } },
      },
    }),
    prisma.technician.count({ where }),
    prisma.technician.count({ where: { isActive: true } }),
    prisma.workAssignment.count({ where: { status: "PENDING" } }),
  ]);

  const techniciansWithScore = technicians.map((technician) => {
    const acceptedIn30Days = technician.assignments.filter((item) => item.status === "ACCEPTED").length;
    const pendingIn30Days = technician.assignments.filter((item) => item.status === "PENDING").length;
    return {
      ...technician,
      acceptedIn30Days,
      pendingIn30Days,
    };
  });

  const avgRating =
    techniciansWithScore.length === 0
      ? 0
      : techniciansWithScore.reduce((sum, item) => sum + Number(item.rating ?? 0), 0) / techniciansWithScore.length;

  return (
    <div className="admin-frame space-y-6">
      <section className="admin-panel-dark rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-white/64">
              <Wrench size={14} />
              Technician Ops
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">技師管理</h1>
            <p className="mt-4 text-sm leading-7 text-white/68 sm:text-base">
              以技能、服務區與接案節奏管理技師供給，降低派工風險與回訪成本。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">名單總數</p>
              <p className="mt-3 text-3xl font-black text-white">{totalCount}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">在職技師</p>
              <p className="mt-3 text-3xl font-black text-white">{activeCount}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/44">待回覆派工</p>
              <p className="mt-3 text-3xl font-black text-white">{pendingAssignments}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel rounded-[30px] p-5 sm:p-6">
        <form className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <label htmlFor="q" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
              搜尋技師
            </label>
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-muted)]" />
              <input
                id="q"
                name="q"
                defaultValue={keyword}
                placeholder="姓名 / 代碼 / 手機"
                className="admin-input pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="active" className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--admin-muted)]">
              在職狀態
            </label>
            <div className="relative">
              <Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-muted)]" />
              <select id="active" name="active" defaultValue={active} className="admin-input appearance-none pl-10">
                <option value="all">全部</option>
                <option value="active">在職</option>
                <option value="inactive">停用</option>
              </select>
            </div>
          </div>

          <button type="submit" className="admin-button">
            套用篩選
          </button>

          <div className="rounded-[18px] bg-[rgba(16,32,44,0.05)] px-4 py-2 text-sm text-[var(--admin-muted)]">
            平均評分 {avgRating.toFixed(2)}
          </div>
        </form>

        <div className="mt-6 overflow-x-auto rounded-[24px] border border-[rgba(16,32,44,0.08)] bg-white/78">
          <table className="admin-table min-w-[960px]">
            <thead>
              <tr>
                <th>技師</th>
                <th>聯絡</th>
                <th>技能</th>
                <th>服務區</th>
                <th>近 30 天接案</th>
                <th>總派工次數</th>
                <th>更新時間</th>
              </tr>
            </thead>
            <tbody>
              {techniciansWithScore.map((technician) => (
                <tr key={technician.id}>
                  <td>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[var(--admin-ink)]">{technician.name}</p>
                      <p className="font-mono text-xs text-[var(--admin-muted)]">{technician.code}</p>
                      <span className={`admin-status-pill ${technician.isActive ? "border-emerald-200 bg-emerald-100 text-emerald-800" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                        {technician.isActive ? "在職" : "停用"}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 text-sm text-[var(--admin-ink)]">
                      <Phone size={14} />
                      <span>{technician.phone}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--admin-muted)]">{technician.email ?? "未填 email"}</p>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {technician.skills.length === 0 && <span className="text-xs text-[var(--admin-muted)]">尚未設定</span>}
                      {technician.skills.map((skill) => (
                        <span key={skill.id} className="admin-chip">
                          {getServiceTypeLabel(skill.serviceType)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="space-y-1">
                      {technician.zones.length === 0 && <p className="text-xs text-[var(--admin-muted)]">尚未設定</p>}
                      {technician.zones.slice(0, 3).map((zone) => (
                        <p key={zone.id} className="text-sm text-[var(--admin-ink)]">
                          {zone.serviceZone.city}
                          {zone.serviceZone.district ?? ""}
                          {" / "}
                          {zone.serviceZone.name}
                        </p>
                      ))}
                      {technician.zones.length > 3 && (
                        <p className="text-xs text-[var(--admin-muted)]">+{technician.zones.length - 3} 個服務區</p>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 text-sm text-[var(--admin-ink)]">
                      <ShieldCheck size={15} />
                      <span>已接 {technician.acceptedIn30Days}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--admin-muted)]">待回覆 {technician.pendingIn30Days}</p>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--admin-ink)]">
                      <Star size={15} className="text-[var(--admin-accent)]" />
                      <span>{technician._count.assignments} 次</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--admin-muted)]">評分 {Number(technician.rating ?? 0).toFixed(2)}</p>
                  </td>
                  <td className="text-sm text-[var(--admin-muted)]">{format(technician.updatedAt, "yyyy/MM/dd HH:mm")}</td>
                </tr>
              ))}
              {techniciansWithScore.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <p className="text-base font-semibold text-[var(--admin-ink)]">查無技師資料</p>
                    <p className="mt-2 text-sm text-[var(--admin-muted)]">請調整關鍵字或篩選條件。</p>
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
