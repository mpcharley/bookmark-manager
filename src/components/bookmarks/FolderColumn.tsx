// src/components/bookmarks/FolderColumn.tsx
'use client'

import { useTranslation } from 'react-i18next' // <-- Добавили импорт
import { useBookmarkStore } from '@/store/bookmarks'
import { findNodeById, findParentNode } from '@/lib/tree-utils'
import { BookmarkNode } from '@/types/bookmark'
import FolderItem from "./FolderItem"
import { Plus, ArrowLeft } from 'lucide-react'

export default function FolderColumn({
  nodes,
  selectedFolderId,
}: {
  nodes: BookmarkNode[]
  selectedFolderId: string | null
}) {
  const { t } = useTranslation() // <-- Инициализация
  const setSelectedFolder = useBookmarkStore((s) => s.setSelectedFolder)
  const deleteNode = useBookmarkStore((s) => s.deleteNode)
  const setCurrentFolder = useBookmarkStore((s) => s.setCurrentFolder)
  const addFolder = useBookmarkStore((s) => s.addFolder)
  const bookmarks = useBookmarkStore((s) => s.bookmarks)

  // Находим текущую выбранную папку
  const selectedFolder = selectedFolderId
    ? findNodeById(bookmarks, selectedFolderId)
    : null

  // Находим её родителя (если есть)
  const parentFolder = selectedFolderId
    ? findParentNode(bookmarks, selectedFolderId)
    : null

  const handleBack = () => {
    if (parentFolder) {
      // Если есть родитель — переходим в него (проваливаем уровень и фокусируемся на нем)
      setCurrentFolder(parentFolder.id)
    } else {
      // Если родителя нет — мы были на верхнем уровне, возвращаемся в корень
      setCurrentFolder(null)
    }
  }

  // 🆕 Обработчик создания папки
  const handleCreateFolder = (parentId: string | null) => {
    const title = prompt(t('Введите название новой папки:'))
    if (title) {
      addFolder(parentId, title)
    }
  }

  return (
    <div className="p-2 flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">

        {/* Выводим имя папки или "Корень" */}
        <span className="text-xs font-semibold text-muted-foreground uppercase truncate max-w-[70%]">
          {selectedFolder ? selectedFolder.title : t('Корень')}
        </span>
        {/* Группа кнопок */}
        <div className="flex items-center gap-1 shrink-0">

          {/* Кнопка Назад (появляется, если есть куда возвращаться) */}
          {(selectedFolder || parentFolder) && (
            <button
              onClick={handleBack}
              className="p-1 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors"
              title={t('Назад')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          {/* Кнопка Создать папку */}
          <button
            onClick={() => handleCreateFolder(selectedFolderId)}
            className="p-1 text-muted-foreground hover:text-primary hover:bg-surface-hover rounded-md transition-colors"
            title={t('Создать папку здесь')}
          >
            <Plus className="h-4 w-4" />
          </button>

        </div>
      </div>
      
      {/* Список папок */}
      <div className="flex-1 overflow-y-auto">
        {nodes.length === 0 && (
          <p className="text-xs text-muted-foreground p-2">{t('Папок нет')}</p>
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
                // Используем интерполяцию {{title}} для подстановки имени папки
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