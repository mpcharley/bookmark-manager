// src/components/bookmarks/BookmarkEditDrawer.tsx
'use client'

import { useEffect, useState, useRef } from 'react'
import { useBookmarkStore } from '@/store/bookmarks'
import { findNodeById, extractDomain } from '@/lib/tree-utils'
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetFooter 
} from "@/components/ui/sheet"
import { ExternalLink, Upload, X } from 'lucide-react'
import { useTranslation } from 'react-i18next' // <-- Добавлен импорт

export default function BookmarkEditDrawer() {
  const { t } = useTranslation() // <-- Инициализация хука
  const { bookmarks, editingLinkId, setEditingLink, updateBookmark } = useBookmarkStore()

  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [icon, setIcon] = useState('')
  const [error, setError] = useState('')
  
  // Ссылка на скрытый инпут для загрузки файла
  const fileInputRef = useRef<HTMLInputElement>(null)

  const link = editingLinkId ? findNodeById(bookmarks, editingLinkId) : null

  // При открытии подтягиваем данные. Если иконки нет — ставим дефолтную от гугла.
  useEffect(() => {
    if (link && link.type === 'link') {
      setTitle(link.title)
      setUrl(link.url)
      
      // Если у ссылки нет сохраненной иконки, но есть URL, берем favicon от Google
      const defaultIcon = link.url ? `https://www.google.com/s2/favicons?domain=${extractDomain(link.url)}&sz=64` : ''
      setIcon(link.icon || defaultIcon)
      setError('')
    }
  }, [link])

  const handleSave = () => {
    if (!editingLinkId) return
    updateBookmark(editingLinkId, { title, url, icon })
    setEditingLink(null)
  }

  // Конвертация загруженного файла в Base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Проверка размера (максимум 100 КБ)
    if (file.size > 100 * 1024) {
      setError(t('Файл слишком большой. Максимальный размер: 100 КБ.'))
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64String = event.target?.result as string
      setIcon(base64String)
      setError('')
    }
    reader.onerror = () => {
      setError(t('Ошибка при чтении файла.'))
    }
    
    // Читаем файл как Data URL (это и есть Base64)
    reader.readAsDataURL(file)
    
    // Очищаем инпут, чтобы можно было загрузить тот же файл снова
    e.target.value = ''
  }

  // Автоматическая подстановка иконки, если пользователь изменил URL и иконки нет
  const handleUrlBlur = () => {
    if (!icon && url) {
      setIcon(`https://www.google.com/s2/favicons?domain=${extractDomain(url)}&sz=64`)
    }
  }

  return (
    <Sheet 
      open={!!editingLinkId} 
      onOpenChange={(open) => !open && setEditingLink(null)}
    >
      <SheetContent className="bg-surface border-border flex flex-col h-full sm:max-w-md w-full p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle className="text-foreground">{t('Редактирование закладки')}</SheetTitle>
        </SheetHeader>

        {link && link.type === 'link' && (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            
            {/* Блок с иконкой по центру */}
            <div className="flex flex-col items-center justify-center gap-3">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 rounded-xl bg-surface-hover border-2 border-dashed border-border hover:border-primary flex items-center justify-center overflow-hidden cursor-pointer transition-colors group relative"
                title={t('Нажмите, чтобы загрузить иконку')}
              >
                {icon ? (
                  <>
                    <img src={icon} alt="Icon" className="w-10 h-10 object-contain group-hover:opacity-30 transition-opacity" />
                    <Upload className="w-5 h-5 text-primary absolute opacity-0 group-hover:opacity-100 transition-opacity" />
                  </>
                ) : (
                  <Upload className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                )}
              </div>
              
              {/* Скрытый инпут для файла */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".ico,.png,.jpg,.jpeg,.svg,.webp,.gif" 
                className="hidden" 
              />
              
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  {t('Нажмите на иконку, чтобы загрузить файл')}
                </p>
                <p className="text-[10px] text-muted-foreground opacity-70">
                  {t('ICO, PNG, JPG, SVG, WEBP, GIF (до 100 КБ)')}
                </p>
              </div>

              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

              {/* Кнопка сброса иконки */}
              {icon && (
                <button 
                  onClick={() => setIcon('')}
                  className="text-xs text-red-500 hover:underline flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> {t('Удалить иконку')}
                </button>
              )}
            </div>

            <hr className="border-border" />

            {/* Инпут Названия */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{t('Название')}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>

            {/* Инпут URL */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{t('Ссылка (URL)')}</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onBlur={handleUrlBlur}
                className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>

            {/* Ссылка для перехода */}
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-2"
            >
              <ExternalLink className="h-4 w-4" /> {t('Открыть в новой вкладке')}
            </a>
          </div>
        )}

        {/* Футер с кнопками */}
        <SheetFooter className="border-t border-border px-6 py-4 flex-col sm:flex-col gap-2 mt-auto">
          <button 
            onClick={handleSave}
            className="w-full bg-primary text-primary-foreground hover:opacity-90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            {t('Сохранить')}
          </button>
          <button 
            onClick={() => setEditingLink(null)}
            className="w-full bg-surface-hover text-foreground hover:bg-border px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            {t('Отмена')}
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}