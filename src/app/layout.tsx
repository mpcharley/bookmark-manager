// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Toolbar from "@/components/bookmarks/Toolbar";
import { ThemeProvider } from "@/components/theme-provider"; // <-- Импорт
import { I18nProvider } from '@/components/i18n-provider';
import { TooltipProvider } from "@/components/ui/tooltip"

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Bookmarks Manager",
  description: "Учебный проект",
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