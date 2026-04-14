import { BarChart2 } from "lucide-react";
import AdminSectionPlaceholder from "@/components/AdminSectionPlaceholder";

export default function ReportsPage() {
  return (
    <AdminSectionPlaceholder
      eyebrow="Business Reports"
      title="數據報表"
      description="報表要回答的是哪個品類賺錢、哪個環節塞車、哪裡容易客訴，而不是只堆更多數字。"
      icon={BarChart2}
      focus={[
        "追蹤進件到完工漏斗，找出卡在審核、報價或派工的比例。",
        "比較冷氣、冰箱、洗衣機、電視四大品類的轉單率與毛利結構。",
        "從售後率與返工率反推門市、商品與技師品質問題。",
      ]}
      upcoming={[
        { title: "營運漏斗", description: "從送件、報價、接受、排程到完工的轉換。" },
        { title: "品類比較", description: "不同家電品類的營收、工時與售後率。" },
        { title: "區域分析", description: "區域進件量、滿載程度與遠距離成本。" },
        { title: "服務品質", description: "準時率、完工率、NPS 與客訴熱點。" },
      ]}
    />
  );
}
