// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Toolbar from "@/components/bookmarks/Toolbar";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from '@/components/i18n-provider';
import { TooltipProvider } from "@/components/ui/tooltip"

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Bookmark Reorganizer",
  description: "A modern, interactive bookmark manager and HTML reorganizer built with Next.js 16, React 19, and Zustand. This application provides a powerful interface to import standard browser bookmark exports, clean them up, group them, and even use AI to categorize them before exporting a perfectly structured HTML file back to your browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${inter.className} antialiased h-screen flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider>
            <TooltipProvider>
              <Toolbar />
              <main className="flex-1 overflow-hidden">
                {children}
              </main>
            </TooltipProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
