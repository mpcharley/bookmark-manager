// src/components/bookmarks/FolderColumn.tsx
'use client'

import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { findNodeById } from '@/lib/tree-utils'
import { BookmarkNode } from '@/types/bookmark'
import FolderItem from "./FolderItem"
import { Plus, ArrowLeft } from 'lucide-react'
import { useScrollRestore } from '@/lib/use-scroll-restore'

export default function FolderColumn({
  nodes,
  selectedFolderId,
  currentFolderId,
  isVisible, // 👈 Добавили проп
}: {
  nodes: BookmarkNode[]
  selectedFolderId: string | null
  currentFolderId: string | null
  isVisible: boolean // 👈 Добавили проп
}) {
  const { t } = useTranslation()
  const setSelectedFolder = useBookmarkStore((s) => s.setSelectedFolder)
  const deleteNode = useBookmarkStore((s) => s.deleteNode)
  const addFolder = useBookmarkStore((s) => s.addFolder)
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const goToParentLevel = useBookmarkStore((s) => s.goToParentLevel)

  // 👇 Передаем isVisible в хук
  const { ref, onScroll } = useScrollRestore(`folder-${currentFolderId || 'root'}`, isVisible)

  const currentFolder = currentFolderId ? findNodeById(bookmarks, currentFolderId) : null

  const handleCreateFolder = (parentId: string | null) => {
    const title = prompt(t('Введите название новой папки:'))
    if (title) addFolder(parentId, title)
  }

  return (
    <div className="p-2 flex flex-col h-full">
      <div className="flex items-center justify-between mb-3 md:mb-2 px-1">
        <span className="text-sm md:text-xs font-semibold text-muted-foreground uppercase truncate max-w-[70%]">
          {currentFolder ? currentFolder.title : t('Корень')}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {(currentFolderId || selectedFolderId) && (
            <button
              onClick={goToParentLevel}
              className="p-2.5 md:p-1 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors"
              title={t('Назад')}
            >
              <ArrowLeft className="h-5 w-5 md:h-4 md:w-4" />
            </button>
          )}

          <button
            onClick={() => handleCreateFolder(currentFolderId)}
            className="p-2.5 md:p-1 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors"
            title={t('Создать папку здесь')}
          >
            <Plus className="h-5 w-5 md:h-4 md:w-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto" ref={ref} onScroll={onScroll}>
        {nodes.length === 0 && (
          <p className="text-sm md:text-xs text-muted-foreground p-3 md:p-2">{t('Папок нет')}</p>
        )}
        <ul>
          {nodes.map((node) => (
            <FolderItem
              key={node.id}
              node={node}
              isActive={node.id === selectedFolderId}
              onClick={() => setSelectedFolder(node.id)}
              onAdd={() => handleCreateFolder(node.id)}
              onDelete={() => {
                if (confirm(t('Удалить папку "{{title}}" и всё её содержимое?', { title: node.title }))) {
                  deleteNode(node.id)
                }
              }}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}