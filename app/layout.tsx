import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "影程 · 拍摄排期",
  description: "简洁、清晰的团队拍摄周排期工具。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
