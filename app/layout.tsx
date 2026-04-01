import type { Metadata } from "next";
import "./globals.css";
import 'material-symbols';

export const metadata: Metadata = {
  title: "北京餐厅地图",
  description: "记录打卡过的北京餐厅",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
