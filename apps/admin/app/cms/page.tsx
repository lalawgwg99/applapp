import { FileText } from "lucide-react";
import AdminSectionPlaceholder from "@/components/AdminSectionPlaceholder";

export default function CmsPage() {
  return (
    <AdminSectionPlaceholder
      eyebrow="Content System"
      title="CMS 頁面"
      description="CMS 應該控制服務頁、安裝說明、常見問答與活動訊息，確保門市話術與網站資訊一致。"
      icon={FileText}
      focus={[
        "管理前台服務內容、常見問題與品類導購，減少人工改版。",
        "讓營運與行銷能更新文案，不必每次都找工程師改程式。",
        "建立頁面版本與發布流程，避免現場資訊錯版。",
      ]}
      upcoming={[
        { title: "頁面清單", description: "首頁模組、品類頁、FAQ 與活動頁的內容入口。" },
        { title: "模組編排", description: "Hero、比較表、服務流程與 CTA 的拖拉式配置。" },
        { title: "SEO 設定", description: "標題、描述、結構化資料與 OG 圖管理。" },
        { title: "發布版本", description: "草稿、送審、上線與回滾紀錄。" },
      ]}
    />
  );
}
