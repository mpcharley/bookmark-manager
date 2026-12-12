// src/components/bookmarks/FolderInspector.tsx
'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { flattenFolders, findNodeById, SITES_FOLDER_ID } from '@/lib/tree-utils'
import ListItem from './ListItem'
import { Search, Undo2 } from 'lucide-react'

export default function FolderInspector() {
  const { t } = useTranslation()
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const selectedNodeIds = useBookmarkStore((s) => s.selectedNodeIds)
  const lastMoveSnapshot = useBookmarkStore((s) => s.lastMoveSnapshot)
  const moveSelectedNodes = useBookmarkStore((s) => s.moveSelectedNodes)
  const undoMove = useBookmarkStore((s) => s.undoMove)

  const [searchQuery, setSearchQuery] = useState('')

  // 1. Экран отмены действия (Undo)
  if (lastMoveSnapshot) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 text-center">
        <p className="text-sm text-foreground mb-4">
          {t('Элементы успешно перемещены')}
        </p>
        <button
          onClick={undoMove}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-colors"
        >
          <Undo2 className="w-4 h-4" />
          {t('Отменить действие')}
        </button>
      </div>
    )
  }

  // 2. Если ничего не выбрано
  if (selectedNodeIds.length === 0) {
    return (
      <div className="p-3 md:p-2">
        <p className="text-sm md:text-xs text-muted-foreground">
          {t('Выберите элементы во втором столбце для перемещения')}
        </p>
      </div>
    )
  }

  // 3. Список папок для перемещения
  const allFolders = flattenFolders(bookmarks, [], SITES_FOLDER_ID)
  const filteredFolders = allFolders.filter((folder) => {
    const query = searchQuery.toLowerCase()
    const pathString = folder.path.join(' / ').toLowerCase()
    const titleString = folder.title.toLowerCase()
    return titleString.includes(query) || pathString.includes(query)
  })

  // Защита от перемещения папки в саму себя или своих потомков
  const isValidTarget = (targetId: string) => {
    for (const selId of selectedNodeIds) {
      const selNode = findNodeById(bookmarks, selId)
      if (selNode && selNode.type === 'folder') {
        if (selNode.id === targetId || findNodeById(selNode.children, targetId)) {
          return false
        }
      }
    }
    return true
  }

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden p-2">
      <div className="flex items-center justify-between mb-3 md:mb-2 px-1 shrink-0">
        <span className="text-sm md:text-xs font-semibold text-primary uppercase">
          {t('Переместить в...')} ({selectedNodeIds.length})
        </span>
      </div>

      <div className="relative mb-3 md:mb-2 shrink-0 px-1">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 md:h-4 md:w-4 text-muted-foreground" />
        </div>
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
          <ListItem 
            className="cursor-pointer"
            onClick={() => moveSelectedNodes(null)}
          >
            <span className="truncate font-medium text-primary">🏠 {t('Корень')}</span>
          </ListItem>
        
          {filteredFolders.length === 0 && (
            <p className="text-sm md:text-xs text-muted-foreground p-3 text-center">{t('Ничего не найдено')}</p>
          )}
          
          {filteredFolders.filter(f => isValidTarget(f.id)).map((folder) => (
            <ListItem 
              key={folder.id}
              className="cursor-pointer"
              onClick={() => moveSelectedNodes(folder.id)}
            >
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
  )
}