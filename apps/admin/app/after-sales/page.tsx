import { MessageSquare } from "lucide-react";
import AdminSectionPlaceholder from "@/components/AdminSectionPlaceholder";

export default function AfterSalesPage() {
  return (
    <AdminSectionPlaceholder
      eyebrow="After Sales"
      title="售後客訴"
      description="售後不是獨立世界，它必須跟原始案件、技師與報價版本串起來，才能快速釐清責任。"
      icon={MessageSquare}
      focus={[
        "把客訴單與原始安裝案件關聯，第一時間知道誰安裝、裝了什麼、何時完工。",
        "區分保固內、施工失誤、產品瑕疵與客戶誤用，縮短判責時間。",
        "追蹤重工、回訪、退款與升級處理狀態，避免售後流程黑箱。",
      ]}
      upcoming={[
        { title: "售後佇列", description: "依緊急度、保固狀態與 SLA 分流案件。" },
        { title: "責任判定", description: "產品、安裝、物流或客戶端原因的分類視圖。" },
        { title: "回訪工單", description: "售後技師派工、照片、零件與完成報告。" },
        { title: "統計面板", description: "品類客訴率、技師返工率與常見故障原因。" },
      ]}
    />
  );
}
