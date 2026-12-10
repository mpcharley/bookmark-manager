// src/components/bookmarks/LinkColumn.tsx
'use client'

import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { BookmarkNode } from '@/types/bookmark'
import ListItem from './ListItem'

export default function LinkColumn({
  nodes,
  selectedLinkId,
}: {
  nodes: BookmarkNode[]
  selectedLinkId: string | null
}) {
  const { t } = useTranslation() // <-- Инициализация
  const setSelectedLink = useBookmarkStore((s) => s.setSelectedLink)
  const setCurrentFolder = useBookmarkStore((s) => s.setCurrentFolder)
  const setEditingLink = useBookmarkStore((s) => s.setEditingLink)
  const deleteNode = useBookmarkStore((s) => s.deleteNode)

  return (
    <div className="p-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">
        {t('Содержимое')}
      </p>

      {nodes.length === 0 && (
        <p className="text-xs text-muted-foreground p-2">{t('Пусто')}</p>
      )}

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
                // Реализовали удаление закладки
                if (confirm(t('Удалить закладку "{{title}}"?', { title: node.title }))) {
                  deleteNode(node.id)
                }
              }}
            >
              {node.icon ? (
                <img src={node.icon} alt="" className="w-4 h-4 object-contain shrink-0" />
              ) : (
                <span className="shrink-0">🔗</span>
              )}
              {node.title}
            </ListItem>
          )
        })}
      </ul>
    </div>
  )
}