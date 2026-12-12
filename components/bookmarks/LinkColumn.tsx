// src/components/bookmarks/LinkColumn.tsx
'use client'

import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { BookmarkNode } from '@/types/bookmark'
import ListItem from './ListItem'
import { ChevronLeft } from 'lucide-react'
import { useScrollRestore } from '@/lib/use-scroll-restore'

export default function LinkColumn({ 
  nodes, 
  selectedLinkId,
  folderId,
  isVisible, // 👈 Добавили проп
}: { 
  nodes: BookmarkNode[], 
  selectedLinkId: string | null,
  folderId: string,
  isVisible: boolean // 👈 Добавили проп
}) {
  const { t } = useTranslation()
  const setSelectedLink = useBookmarkStore((s) => s.setSelectedLink)
  const setCurrentFolder = useBookmarkStore((s) => s.setCurrentFolder)
  const setEditingLink = useBookmarkStore((s) => s.setEditingLink)
  const deleteNode = useBookmarkStore((s) => s.deleteNode)
  const goToParentLevel = useBookmarkStore((s) => s.goToParentLevel)

  // 👇 Передаем isVisible в хук
  const { ref, onScroll } = useScrollRestore(`link-${folderId}`, isVisible)

  return (
    <div className="p-2 h-full flex flex-col">
      <div className="md:hidden flex items-center mb-3">
        <button
          onClick={goToParentLevel} 
          className="flex items-center text-base font-medium text-primary hover:underline p-2 -ml-2 rounded-md"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          {t('Назад')}
        </button>
      </div>

      <p className="text-sm md:text-xs font-semibold text-muted-foreground uppercase mb-3 md:mb-2 px-1">
        {t('Содержимое')}
      </p>

      {nodes.length === 0 && (
        <p className="text-sm md:text-xs text-muted-foreground p-3 md:p-2">{t('Пусто')}</p>
      )}
      
      <div className="flex-1 overflow-y-auto" ref={ref} onScroll={onScroll}>
        <ul>
          {nodes.map((node) => {
            if (node.type === 'folder') {
              return (
                <ListItem
                  key={node.id}
                  onClick={() => setCurrentFolder(node.id)}
                  onDelete={() => {
                    if (confirm(t('Удалить папку "{{title}}" и всё её содержимое?', { title: node.title }))) {
                      deleteNode(node.id)
                    }
                  }}
                >
                  {node.isPersonalToolbar ? '📌' : '📁'} {node.title}
                </ListItem>
              )
            }

            const isSelected = node.id === selectedLinkId
            return (
              <ListItem
                key={node.id}
                isActive={isSelected}
                onClick={() => setSelectedLink(node.id)}
                onEdit={() => setEditingLink(node.id)}
                onDelete={() => {
                  if (confirm(t('Удалить закладку "{{title}}"?', { title: node.title }))) {
                    deleteNode(node.id)
                  }
                }}
              >
                {node.icon ? (
                  <img src={node.icon} alt="" className="w-5 h-5 md:w-4 md:h-4 object-contain shrink-0" />
                ) : (
                  <span className="shrink-0 text-base md:text-sm">🔗</span>
                )}
                {node.title}
              </ListItem>
            )
          })}
        </ul>
      </div>
    </div>
  )
}