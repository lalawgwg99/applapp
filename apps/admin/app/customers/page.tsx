import { Users } from "lucide-react";
import AdminSectionPlaceholder from "@/components/AdminSectionPlaceholder";

export default function CustomersPage() {
  return (
    <AdminSectionPlaceholder
      eyebrow="Customer Hub"
      title="會員管理"
      description="會員頁應該把歷史案件、聯絡紀錄、裝機地址與售後狀況集中，支援再次銷售與售後判斷。"
      icon={Users}
      focus={[
        "以手機與地址快速搜尋客戶，縮短客服與門市查詢時間。",
        "建立客戶 360 檔案，串接歷史報價、安裝與售後紀錄。",
        "辨識高價值與高風險客戶，做不同的服務策略。",
      ]}
      upcoming={[
        { title: "會員檔案", description: "基本資訊、聯絡偏好、門市來源與標籤分群。" },
        { title: "案件歷史", description: "每位客戶的進件、報價、工單與售後時間軸。" },
        { title: "地址資產", description: "常用地址、樓層、電梯與建物型態快取。" },
        { title: "互動紀錄", description: "客服電話、LINE、簡訊與補件往來摘要。" },
      ]}
    />
  );
}
