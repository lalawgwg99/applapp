import type { Metadata } from "next";
import { Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const bodySans = Noto_Sans_TC({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "700", "900"],
});

const displaySerif = Noto_Serif_TC({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "700", "900"],
});

export const metadata: Metadata = {
  title: "家電到府服務 | 冷氣、冰箱、洗衣機、電視專業維修安裝",
  description: "專業家電到府服務，冷氣安裝維修、冰箱維修、洗衣機維修、電視維修、冷氣清洗，快速預約、透明報價。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW" className={`${bodySans.variable} ${displaySerif.variable}`}>
      <body className="site-shell">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
