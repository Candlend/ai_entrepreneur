import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { UserProfileProvider } from "@/lib/context/UserProfileContext";
import { FoodTrackingProvider } from "@/lib/context/FoodTrackingContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "瘦享AI - 智能减肥助手",
  description:
    "AI驱动的智能减肥助手，拍照识别食物热量，体脂率分析，个性化减肥建议",
  keywords: ["减肥", "AI", "热量追踪", "食物识别", "体脂率", "健康管理"],
  authors: [{ name: "AI Entrepreneur Team" }],
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.variable}>
        <UserProfileProvider>
          <FoodTrackingProvider>
            {children}
          </FoodTrackingProvider>
        </UserProfileProvider>
      </body>
    </html>
  );
}
