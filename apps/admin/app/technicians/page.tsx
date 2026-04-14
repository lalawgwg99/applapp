import { Wrench } from "lucide-react";
import AdminSectionPlaceholder from "@/components/AdminSectionPlaceholder";

export default function TechniciansPage() {
  return (
    <AdminSectionPlaceholder
      eyebrow="Technician Ops"
      title="技師管理"
      description="技師模組不是單純名單，而是技能、區域、可接案時段與評分的營運中心。"
      icon={Wrench}
      focus={[
        "用技能與服務區域過濾可派工人選，避免人工比對 Excel。",
        "在派工前看到接單率、近期負載與到場準時率，減少錯派。",
        "把技師證照、冷媒資格與特殊安裝能力集中管理。",
      ]}
      upcoming={[
        { title: "技師總覽", description: "列表、狀態、技能、服務區與評分摘要。" },
        { title: "排班與容量", description: "日曆式時段容量，對應工單長度與移動距離。" },
        { title: "績效分析", description: "完工率、客訴率、加價變更單與回訪數據。" },
        { title: "資格維護", description: "證照、保險、訓練到期日與附件管理。" },
      ]}
    />
  );
}
