// src/components/bookmarks/ActionsMenu.tsx
'use client'

import { useState } from 'react'
import { useBookmarkStore } from '@/store/bookmarks'
import { SITES_FOLDER_ID } from '@/lib/tree-utils'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Menu, Layers, RefreshCw, HelpCircle, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import AISortDrawer from './AISortDrawer'

export default function ActionsMenu() {
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const groupByDomains = useBookmarkStore((s) => s.groupByDomains)
  const syncWithSites = useBookmarkStore((s) => s.syncWithSites)
  const { t } = useTranslation()

  const tooltip1 = 'Создает новую папку "Сайты" в корне и раскладывает в нее все ссылки по доменам.'
  const tooltip2 = 'Удаляет из вашего основного дерева те закладки, которые вы удалили из папки "Сайты".'

  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false)

  return (
    <>
    <Sheet>
      <SheetTrigger
        disabled={bookmarks.length === 0}
        className="p-2 text-foreground hover:bg-surface-hover rounded-md transition-colors outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Menu className="h-5 w-5" />
      </SheetTrigger>

      {/* side="left" делает выезд слева */}
      <SheetContent side="left" className="w-[300px] sm:w-[400px] bg-surface border-r border-border flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border flex flex-row items-center justify-between">
          <SheetTitle className="text-foreground">{t('Действия')}</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {/* Кнопка AI-сортировки */}
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group">
            <button
              onClick={() => {
                // Закрываем текущее меню и открываем AI-шторку
                // (В Base UI можно просто вызвать setIsAiDrawerOpen(true))
                setIsAiDrawerOpen(true)
              }}
              className="flex-1 flex items-center gap-3 text-left outline-none"
            >
              <div className="p-2 bg-primary/10 rounded-md shrink-0">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium text-sm text-foreground">{t("AI Сортировка")}</span>
            </button>
          </div>

          <div className="h-px bg-border my-1" />
          {/* Действие 1: Разбить по сайтам */}
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group">
            <button
              onClick={() => groupByDomains(t('Сайты'), t('Другие сайты'))}
              className="flex-1 flex items-center gap-3 text-left outline-none"
            >
              <div className="p-2 bg-primary/10 rounded-md shrink-0">
                <Layers className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium text-sm text-foreground">{t('Разбить по сайтам')}</span>
            </button>

            {/* Кликабельная подсказка (Popover) */}
            <Popover>
              <PopoverTrigger className="p-2 text-muted-foreground hover:text-foreground rounded-full outline-none">
                <HelpCircle className="h-4 w-4" />
              </PopoverTrigger>
              <PopoverContent side="bottom" align="end" className="w-64 text-sm bg-surface border-border text-foreground">
                {t(tooltip1)}
              </PopoverContent>
            </Popover>
          </div>

          <div className="h-px bg-border my-1" />

          {/* Действие 2: Синхронизировать */}
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group">
            <button
              onClick={() => {
                const hasSitesFolder = bookmarks.some(b => b.id === SITES_FOLDER_ID);
                if (!hasSitesFolder) {
                  alert(t('Папка "Сайты" не найдена. Сначала нажмите "Разбить по сайтам".'));
                  return;
                }
                if (confirm(t('Удалить из основного дерева все ссылки, которых нет в папке "Сайты"?'))) {
                  syncWithSites()
                }
              }}
              className="flex-1 flex items-center gap-3 text-left outline-none"
            >
              <div className="p-2 bg-red-500/10 rounded-md shrink-0">
                <RefreshCw className="h-5 w-5 text-red-500" />
              </div>
              <span className="font-medium text-sm text-foreground">{t('Синхронизировать')}</span>
            </button>

            {/* Кликабельная подсказка (Popover) */}
            <Popover>
              <PopoverTrigger className="p-2 text-muted-foreground hover:text-foreground rounded-full outline-none">
                <HelpCircle className="h-4 w-4" />
              </PopoverTrigger>
              <PopoverContent side="bottom" align="end" className="w-64 text-sm bg-surface border-border text-foreground">
                {t(tooltip2)}
              </PopoverContent>
            </Popover>
          </div>

        </div>
      </SheetContent>
    </Sheet>
     {/* Вызов шторки AI */}
      <AISortDrawer open={isAiDrawerOpen} onOpenChange={setIsAiDrawerOpen} />
    </>
  )
}