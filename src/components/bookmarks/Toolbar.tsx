// src/components/bookmarks/Toolbar.tsx
'use client'

import { useBookmarkStore } from '@/store/bookmarks'
import { transformBookmarks } from '@/lib/transform-bookmarks'
import { exportToHtml } from '@/lib/export-bookmarks'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel, 
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, Layers, RefreshCw, Bookmark, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import ActionsMenu from './ActionsMenu'

export default function Toolbar() {
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const setBookmarks = useBookmarkStore((s) => s.setBookmarks)
  const groupByDomains = useBookmarkStore((s) => s.groupByDomains)
  const syncWithSites = useBookmarkStore((s) => s.syncWithSites)
  
  // Достаем функцию t и экземпляр i18n для смены языка
  const { t, i18n } = useTranslation()

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const html = await file.text()

    try {
      const tree = transformBookmarks(html)
      setBookmarks(tree)
    } catch (error) {
      console.error('Ошибка парсинга:', error)
    }

    e.target.value = ''
  }

  const handleExport = () => {
    if (bookmarks.length === 0) return

    const htmlString = exportToHtml(bookmarks)
    const blob = new Blob([htmlString], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url

    const date = new Date().toISOString().split('T')[0]
    link.download = `bookmarks-export-${date}.html`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex items-center justify-between h-16 px-6 bg-surface border-b border-border">

      {/* ЛЕВАЯ ЧАСТЬ: Логотип */}
      <div className="flex items-center gap-2 w-1/12">
        <Bookmark className='text-primary' />
        <span className="text-xl font-bold tracking-tight text-primary select-none">
          {t('Bookmarks')}
        </span>
      </div>

      {/* ЦЕНТРАЛЬНАЯ ЧАСТЬ: Кнопки и меню */}
      <div className="flex-1 flex items-center justify-start gap-2">
        <ActionsMenu />
      </div>
      
      {/* ПРАВАЯ ЧАСТЬ: Экспорт, Язык и Загрузка */}
      <div className="flex items-center justify-end gap-3 w-1/4">
        
        {/* 🆕 Переключатель языков (Иконка) */}
        <DropdownMenu>
          <DropdownMenuTrigger className="p-2 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors outline-none">
            <Languages className="h-5 w-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            
            {/* 👇 ДОБАВЛЯЕМ ОБЕРТКУ ГРУППЫ */}
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('Язык')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={() => i18n.changeLanguage('en')} className="cursor-pointer">
                🇬🇧 English
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => i18n.changeLanguage('ru')} className="cursor-pointer">
                🇷🇺 Русский
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => i18n.changeLanguage('de')} className="cursor-pointer">
                🇩🇪 Deutsch
              </DropdownMenuItem>
            </DropdownMenuGroup>
            {/* 👆 КОНЕЦ ОБЕРТКИ */}

          </DropdownMenuContent>
        </DropdownMenu>

        <button
          onClick={handleExport}
          disabled={bookmarks.length === 0}
          className="cursor-pointer bg-surface-hover text-foreground hover:bg-border text-sm font-medium px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('Экспорт')}
        </button>

        <label className="cursor-pointer bg-primary text-accent-fg hover:opacity-90 text-sm font-medium px-4 py-2 rounded-md transition-all shadow-sm">
          {t('Загрузить файл')}
          <input type="file" accept=".html" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>
    </div>
  )
}