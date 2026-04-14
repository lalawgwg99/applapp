type StatusMeta = {
  label: string;
  className: string;
};

const STATUS_META: Record<string, StatusMeta> = {
  DRAFT: { label: "草稿", className: "border-slate-200 bg-slate-100 text-slate-600" },
  SUBMITTED: { label: "已送出", className: "border-slate-200 bg-slate-100 text-slate-700" },
  UNDER_REVIEW: { label: "審核中", className: "border-amber-200 bg-amber-100 text-amber-800" },
  NEEDS_MORE_INFO: { label: "需補件", className: "border-orange-200 bg-orange-100 text-orange-800" },
  QUOTED: { label: "已報價", className: "border-sky-200 bg-sky-100 text-sky-800" },
  QUOTE_ACCEPTED: { label: "報價已接受", className: "border-blue-200 bg-blue-100 text-blue-800" },
  SCHEDULED: { label: "已預約", className: "border-violet-200 bg-violet-100 text-violet-800" },
  DISPATCHED: { label: "已派工", className: "border-indigo-200 bg-indigo-100 text-indigo-800" },
  ON_SITE: { label: "已到場", className: "border-cyan-200 bg-cyan-100 text-cyan-800" },
  INSTALLED: { label: "安裝完成", className: "border-emerald-200 bg-emerald-100 text-emerald-800" },
  RECYCLE_IN_PROGRESS: { label: "回收處理中", className: "border-teal-200 bg-teal-100 text-teal-800" },
  SUBSIDY_IN_PROGRESS: { label: "補助申請中", className: "border-lime-200 bg-lime-100 text-lime-800" },
  COMPLETED: { label: "已結案", className: "border-emerald-200 bg-emerald-100 text-emerald-900" },
  AFTER_SALES: { label: "售後中", className: "border-rose-200 bg-rose-100 text-rose-800" },
  CANCELLED: { label: "已取消", className: "border-red-200 bg-red-100 text-red-700" },
};

const CATEGORY_LABEL: Record<string, string> = {
  AIR_CONDITIONER: "冷氣",
  REFRIGERATOR: "冰箱",
  WASHER: "洗衣機",
  TELEVISION: "電視",
};

const QUOTE_STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  PUBLISHED: "已發佈",
  ACCEPTED: "已接受",
  EXPIRED: "已過期",
  REJECTED: "已拒絕",
};

const WORK_ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "待確認",
  CONFIRMED: "已確認",
  EN_ROUTE: "前往中",
  ARRIVED: "已到場",
  INSTALLING: "施工中",
  WAITING_CUSTOMER_APPROVAL: "待客戶確認",
  DONE: "完成",
  FAILED: "失敗",
  CANCELLED: "取消",
};

const RISK_LEVEL_LABEL: Record<string, string> = {
  LOW: "低風險",
  MEDIUM: "中風險",
  HIGH: "高風險",
  REQUIRES_SITE_SURVEY: "需到府場勘",
};

export function getRequestStatusMeta(status: string): StatusMeta {
  return STATUS_META[status] ?? { label: status, className: "border-slate-200 bg-slate-100 text-slate-700" };
}

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABEL[category] ?? startCase(category);
}

export function getQuoteStatusLabel(status: string): string {
  return QUOTE_STATUS_LABEL[status] ?? startCase(status);
}

export function getWorkOrderStatusLabel(status: string): string {
  return WORK_ORDER_STATUS_LABEL[status] ?? startCase(status);
}

export function getRiskLevelLabel(level: string): string {
  return RISK_LEVEL_LABEL[level] ?? startCase(level);
}

export function startCase(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
