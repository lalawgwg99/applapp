import type { Metadata } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const adminSans = Noto_Sans_TC({
  subsets: ["latin"],
  variable: "--font-admin",
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = { title: "家電服務平台 — 後台管理" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW" className={adminSans.variable}>
      <body className="admin-shell">
        <Sidebar />
        <main className="admin-main">{children}</main>
      </body>
    </html>
  );
}
