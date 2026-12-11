// src/components/bookmarks/Toolbar.tsx
'use client'

import { useBookmarkStore } from '@/store/bookmarks'
import { transformBookmarks } from '@/lib/transform-bookmarks'
import { exportToHtml } from '@/lib/export-bookmarks'
import ActionsMenu from './ActionsMenu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel, 
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bookmark, Languages, Download, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function Toolbar() {
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const setBookmarks = useBookmarkStore((s) => s.setBookmarks)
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
    <div className="flex items-center justify-between h-16 px-4 md:px-6 bg-surface border-b border-border gap-4">
      
      {/* ЛЕВАЯ ЧАСТЬ: Бургер + Логотип */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Меню действий (всегда в виде бургера) */}
        <div className="flex items-center">
          <ActionsMenu/>
        </div>
        
        <div className="w-px h-6 bg-border mx-1 hidden sm:block"></div> {/* Декоративный разделитель */}
        
        <Bookmark className='text-primary ml-1' /> 
        <span className="text-xl font-bold tracking-tight text-primary select-none">
          {t('Bookmarks')}
        </span>
      </div>

      {/* ПРАВАЯ ЧАСТЬ: Экспорт, Язык и Загрузка */}
      <div className="flex items-center justify-end gap-1 md:gap-3 shrink-0">
        
        {/* Переключатель языков */}
        <DropdownMenu>
          <DropdownMenuTrigger className="p-2 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors outline-none">
            <Languages className="h-5 w-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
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
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Кнопка Экспорт */}
        <button
          onClick={handleExport}
          disabled={bookmarks.length === 0}
          className="cursor-pointer flex items-center justify-center whitespace-nowrap bg-surface-hover text-foreground hover:bg-border text-sm font-medium p-2 md:px-4 md:py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title={t('Экспорт')}
        >
          <Download className="h-5 w-5 md:hidden" />
          <span className="hidden md:inline">{t('Экспорт')}</span>
        </button>

        {/* Кнопка Загрузить */}
        <label className="cursor-pointer flex items-center justify-center whitespace-nowrap bg-primary text-accent-fg hover:opacity-90 text-sm font-medium p-2 md:px-4 md:py-2 rounded-md transition-all shadow-sm" title={t('Загрузить файл')}>
          <Upload className="h-5 w-5 md:hidden" />
          <span className="hidden md:inline">{t('Загрузить файл')}</span>
          <input type="file" accept=".html" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>
    </div>
  )
}