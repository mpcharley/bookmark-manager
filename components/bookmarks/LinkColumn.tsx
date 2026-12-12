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
  folderId,
  isVisible,
}: { 
  nodes: BookmarkNode[], 
  folderId: string,
  isVisible: boolean
}) {
  const { t } = useTranslation()
  const selectedNodeIds = useBookmarkStore((s) => s.selectedNodeIds)
  const toggleNodeSelection = useBookmarkStore((s) => s.toggleNodeSelection)
  const setCurrentFolder = useBookmarkStore((s) => s.setCurrentFolder)
  const setEditingLink = useBookmarkStore((s) => s.setEditingLink)
  const deleteNode = useBookmarkStore((s) => s.deleteNode)
  const goToParentLevel = useBookmarkStore((s) => s.goToParentLevel)

  const { ref, onScroll } = useScrollRestore(`link-${folderId}`, isVisible)

  // 👇 Логика перехода в папку с подтверждением
  const handleFolderClick = (id: string) => {
    if (selectedNodeIds.length > 0) {
      if (confirm(t('Переход в папку сбросит выбранные элементы. Продолжить?'))) {
        setCurrentFolder(id)
      }
    } else {
      setCurrentFolder(id)
    }
  }

  const handleDelete = (node: BookmarkNode) => {
    if (node.type === 'folder') {
      if (confirm(t('Удалить папку "{{title}}" и всё её содержимое?', { title: node.title }))) {
        deleteNode(node.id)
      }
    } else {
      if (confirm(t('Удалить закладку "{{title}}"?', { title: node.title }))) {
        deleteNode(node.id)
      }
    }
  }

  const isMultiSelecting = selectedNodeIds.length > 0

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
            const isSelected = selectedNodeIds.includes(node.id)
            
            return (
              <ListItem
                key={node.id}
                isActive={isSelected}
                onClick={() => {
                  if (node.type === 'folder') {
                    handleFolderClick(node.id)
                  } else {
                    toggleNodeSelection(node.id)
                  }
                }}
                // Прячем кнопки действий, если включен режим выбора
                onEdit={!isMultiSelecting && node.type === 'link' ? () => setEditingLink(node.id) : undefined}
                onDelete={!isMultiSelecting ? () => handleDelete(node) : undefined}
              >
                {/* 👇 Чекбокс */}
                <input 
                  type="checkbox" 
                  checked={isSelected}
                  onChange={() => {}} // Управляется через onClick
                  onClick={(e) => { e.stopPropagation(); toggleNodeSelection(node.id); }}
                  className="w-4 h-4 md:w-3 md:h-3 rounded border-border text-primary focus:ring-primary bg-surface shrink-0 cursor-pointer"
                />
                
                {node.type === 'folder' ? (
                  <>{node.isPersonalToolbar ? '📌' : '📁'} {node.title}</>
                ) : (
                  <>
                    {node.icon ? (
                      <img src={node.icon} alt="" className="w-5 h-5 md:w-4 md:h-4 object-contain shrink-0" />
                    ) : (
                      <span className="shrink-0 text-base md:text-sm">🔗</span>
                    )}
                    {node.title}
                  </>
                )}
              </ListItem>
            )
          })}
        </ul>
      </div>
    </div>
  )
}