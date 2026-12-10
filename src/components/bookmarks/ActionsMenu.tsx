// src/components/bookmarks/ActionsMenu.tsx
'use client'

import { useBookmarkStore } from '@/store/bookmarks'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ChevronDown, Layers, RefreshCw, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function ActionsMenu() {
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const groupByDomains = useBookmarkStore((s) => s.groupByDomains)
  const syncWithSites = useBookmarkStore((s) => s.syncWithSites)
  const { t } = useTranslation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={bookmarks.length === 0}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground bg-surface-hover hover:bg-border rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t('Действия')}
        <ChevronDown className="h-4 w-4 opacity-50" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('Инструменты')}</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {/* Действие 1 */}
          <DropdownMenuItem onClick={groupByDomains} className="cursor-pointer flex items-center gap-2 pr-2">
            <Layers className="h-4 w-4 shrink-0" />
            <span className="flex-1">{t('Разбить по сайтам')}</span>
            
            <Tooltip>
              {/* Убрали asChild, повесили onClick и className прямо на TooltipTrigger */}
              <TooltipTrigger 
                onClick={(e) => e.stopPropagation()} 
                className="text-muted-foreground hover:text-foreground rounded-full p-0.5 outline-none cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-[200px]">
                <p>{t('Создает новую папку "Сайты" в корне и раскладывает в нее все ссылки по доменам.')}</p>
              </TooltipContent>
            </Tooltip>
          </DropdownMenuItem>

          {/* Действие 2 */}
          <DropdownMenuItem
            onClick={() => {
              if (confirm(t('Удалить из основного дерева все ссылки, которых нет в папке "Сайты"?'))) {
                syncWithSites()
              }
            }}
            className="cursor-pointer flex items-center gap-2 pr-2"
          >
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span className="flex-1">{t('Синхронизировать')}</span>
            
            <Tooltip>
              <TooltipTrigger 
                onClick={(e) => e.stopPropagation()} 
                className="text-muted-foreground hover:text-foreground rounded-full p-0.5 outline-none cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-[200px]">
                <p>{t('Удаляет из вашего основного дерева те закладки, которые вы удалили из папки "Сайты".')}</p>
              </TooltipContent>
            </Tooltip>
          </DropdownMenuItem>
          
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}