'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next' // <-- Добавили импорт
import { useBookmarkStore } from '@/store/bookmarks'
import { findFoldersContaining, flattenFolders } from '@/lib/tree-utils'
import ListItem from './ListItem'
import { Search } from 'lucide-react'

export default function FolderInspector({ selectedLinkId }: { selectedLinkId: string | null }) {
  const { t } = useTranslation() // <-- Инициализация
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const toggleLinkInFolder = useBookmarkStore((s) => s.toggleLinkInFolder)
  const resetLinkFolders = useBookmarkStore((s) => s.resetLinkFolders)

  // Стейт для строки поиска
  const [searchQuery, setSearchQuery] = useState('')

  if (!selectedLinkId) {
    return (
      <div className="p-2">
        <p className="text-xs text-muted-foreground p-2">{t('Выберите закладку во втором столбце')}</p>
      </div>
    )
  }

  const allFolders = flattenFolders(bookmarks)
  const checkedFolderIds = findFoldersContaining(bookmarks, selectedLinkId)

  const checkedFolders = allFolders.filter((f) => checkedFolderIds.includes(f.id))
  const uncheckedFolders = allFolders.filter((f) => !checkedFolderIds.includes(f.id))

  // Фильтруем список всех папок по поисковому запросу (по названию или по пути)
  const filteredUncheckedFolders = uncheckedFolders.filter((folder) => {
    const query = searchQuery.toLowerCase()
    const pathString = folder.path.join(' / ').toLowerCase()
    const titleString = folder.title.toLowerCase()

    return titleString.includes(query) || pathString.includes(query)
  })

  return (
    <div className="p-2 flex flex-col h-full">
      {/* Блок отмеченных */}
      {checkedFolders.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase">{t('Выбрано в')}</span>
            <button
              onClick={() => resetLinkFolders(selectedLinkId)}
              className="text-xs text-primary hover:underline"
            >
              {t('Сбросить всё')}
            </button>
          </div>
          <ul className="space-y-1 bg-accent-bg p-2 rounded-md border border-accent/20">
            {checkedFolders.map((folder) => (
              <ListItem
                key={folder.id}
                className="cursor-pointer bg-surface"
                onClick={() => toggleLinkInFolder(selectedLinkId, folder.id)}
              >
                <input
                  type="checkbox"
                  checked
                  readOnly
                  className="rounded border-border text-primary focus:ring-primary bg-surface"
                />
                <span className="truncate">
                  {folder.path.length > 0 && (
                    <span className="text-muted-foreground">{folder.path.join(' / ')} / </span>
                  )}
                  {folder.title}
                </span>
              </ListItem>
            ))}
          </ul>
        </div>
      )}

      {/* Блок всех папок */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-2 px-1 shrink-0">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            {t('Все папки')}
          </span>
        </div>

        {/* 🆕 Поле поиска */}
        <div className="relative mb-2 shrink-0 px-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <input
            type="text"
            placeholder={t('Поиск папки...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-input rounded-md pl-9 pr-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
        </div>

        {/* Список папок (скроллится отдельно) */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <ul className="space-y-1">
            {filteredUncheckedFolders.length === 0 && (
              <p className="text-xs text-muted-foreground p-2 text-center">{t('Ничего не найдено')}</p>
            )}
            
            {filteredUncheckedFolders.map((folder) => (
              <ListItem 
                key={folder.id}
                className="cursor-pointer"
                onClick={() => toggleLinkInFolder(selectedLinkId, folder.id)}
              >
                <input 
                  type="checkbox" 
                  checked={false} 
                  readOnly
                  className="rounded border-border text-primary focus:ring-primary bg-surface"
                />
                <span className="truncate">
                  {folder.path.length > 0 && (
                    <span className="text-muted-foreground">{folder.path.join(' / ')} / </span>
                  )}
                  {folder.title}
                </span>
              </ListItem>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}