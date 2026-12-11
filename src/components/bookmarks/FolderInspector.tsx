// src/components/bookmarks/FolderInspector.tsx
'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { findFoldersContaining, flattenFolders, SITES_FOLDER_ID } from '@/lib/tree-utils'
import ListItem from './ListItem'
import { Search } from 'lucide-react'

export default function FolderInspector({ selectedLinkId }: { selectedLinkId: string | null }) {
  const { t } = useTranslation()
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const toggleLinkInFolder = useBookmarkStore((s) => s.toggleLinkInFolder)
  const resetLinkFolders = useBookmarkStore((s) => s.resetLinkFolders)

  const [searchQuery, setSearchQuery] = useState('')

  if (!selectedLinkId) {
    return (
      <div className="p-3 md:p-2">
        <p className="text-sm md:text-xs text-muted-foreground">{t('Выберите закладку во втором столбце')}</p>
      </div>
    )
  }

  const allFolders = flattenFolders(bookmarks, [], SITES_FOLDER_ID)
  const checkedFolderIds = findFoldersContaining(bookmarks, selectedLinkId)

  const checkedFolders = allFolders.filter((f) => checkedFolderIds.includes(f.id))
  const uncheckedFolders = allFolders.filter((f) => !checkedFolderIds.includes(f.id))

  const filteredUncheckedFolders = uncheckedFolders.filter((folder) => {
    const query = searchQuery.toLowerCase()
    const pathString = folder.path.join(' / ').toLowerCase()
    const titleString = folder.title.toLowerCase()
    return titleString.includes(query) || pathString.includes(query)
  })

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden p-2">
      {checkedFolders.length > 0 && (
        <div className="mb-4 flex-none flex flex-col min-h-0 max-h-[40%]">
          <div className="flex items-center justify-between mb-3 md:mb-2 px-1 shrink-0">
            <span className="text-sm md:text-xs font-semibold text-muted-foreground uppercase">{t('Выбрано в')}</span>
            <button
              onClick={() => resetLinkFolders(selectedLinkId)}
              // 👇 Кнопка "Сбросить" больше на мобильных
              className="text-sm md:text-xs text-primary hover:underline p-2 -mr-2 rounded-md"
            >
              {t('Сбросить всё')}
            </button>
          </div>
          <ul className="space-y-1 bg-accent-bg p-2 rounded-md border border-accent/20 overflow-y-auto min-h-0">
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
                  className="w-4 h-4 md:w-3 md:h-3 rounded border-border text-primary focus:ring-primary bg-surface shrink-0"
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

      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 md:mb-2 px-1 shrink-0">
          <span className="text-sm md:text-xs font-semibold text-muted-foreground uppercase">
            {t('Все папки')}
          </span>
        </div>

        <div className="relative mb-3 md:mb-2 shrink-0 px-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 md:h-4 md:w-4 text-muted-foreground" />
          </div>
          {/* 👇 Поле поиска выше на мобильных */}
          <input
            type="text"
            placeholder={t('Поиск папки...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-input rounded-md pl-11 md:pl-9 pr-3 py-2.5 md:py-1.5 text-base md:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
        </div>

        <div className="flex-1 overflow-y-auto min-h-0 px-1">
          <ul className="space-y-1">
            {filteredUncheckedFolders.length === 0 && (
              <p className="text-sm md:text-xs text-muted-foreground p-3 text-center">{t('Ничего не найдено')}</p>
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
                  className="w-4 h-4 md:w-3 md:h-3 rounded border-border text-primary focus:ring-primary bg-surface shrink-0"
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