// src/components/bookmarks/LinkColumn.tsx
'use client'

import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { BookmarkNode } from '@/types/bookmark'
import ListItem from './ListItem'
import { ChevronLeft, SquareCheck } from 'lucide-react'
import { useScrollRestore } from '@/lib/use-scroll-restore'
import { Checkbox } from "@/components/ui/checkbox"
import { findNodeById } from '@/lib/tree-utils'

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
  const setSelectedNodes = useBookmarkStore((s) => s.setSelectedNodes)
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const selectedFolderId = useBookmarkStore((s) => s.selectedFolderId)

  const selectedFolder = selectedFolderId ? findNodeById(bookmarks, selectedFolderId) : null
  const selectedFolderName = selectedFolder ? selectedFolder.title : null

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

  // 👇 Логика "Выбрать все"
  const allNodeIds = nodes.map(n => n.id)
  const isAllSelected = nodes.length > 0 && allNodeIds.every(id => selectedNodeIds.includes(id))

  const handleToggleAll = () => {
    if (isAllSelected) {
      setSelectedNodes([]) // Снимаем всё
    } else {
      setSelectedNodes(allNodeIds) // Выделяем всё в текущей папке
    }
  }

  return (
    <div className="p-2 h-full flex flex-col">
      <div className="md:hidden flex items-center justify-between mb-3">
        <button
          onClick={goToParentLevel}
          className="flex items-center text-base font-medium text-primary hover:underline p-2 -ml-2 rounded-md"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          {t('Назад')}
        </button>
        
      </div>

      <div className="flex items-center justify-between mb-3 md:mb-2 px-1 md:flex-row-reverse">

        <div className="truncate">
          {nodes.length > 0 && (
            <button
              onClick={handleToggleAll}
              className={`text-sm  md:text-xs uppercase flex items-center text-sm font-medium ${isAllSelected ? `text-primary` : `text-muted-foreground`}`}
              title={isAllSelected ? t('Снять выделение') : t('Выбрать все')}
            >
              {isAllSelected ? t('Снять выделение') : t('Выбрать все')}
            </button>
          )}
        </div>

        <p className="text-sm md:text-xs font-semibold text-muted-foreground uppercase truncate">
          {t('Содержимое')}
          {nodes.length > 0 && selectedFolderName && (
            <>
              :&nbsp;{selectedFolderName}
            </>
          )}
        </p>


      </div>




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
                {/* 👇 Оборачиваем Checkbox в div для обработки клика */}
                <div
                  className="flex items-center justify-center pl-1 pr-1 h-full mr-2 md:mr-0"
                  onClick={(e) => e.stopPropagation()} // Останавливаем клик, чтобы он не триггерил кнопку
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleNodeSelection(node.id)}
                    className="w-6 h-6 md:w-4 md:h-4 rounded border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                </div>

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