// src/components/bookmarks/BookmarkWorkspace.tsx
'use client'

import { useTranslation } from 'react-i18next' // <-- Добавили импорт
import { useBookmarkStore } from '@/store/bookmarks'
import { findNodeById } from '@/lib/tree-utils'
import FolderColumn from './FolderColumn'
import LinkColumn from './LinkColumn'
import FolderInspector from './FolderInspector'
import BookmarkEditDrawer from './BookmarkEditDrawer'

export default function BookmarkWorkspace() {
  const { t } = useTranslation() // <-- Инициализация
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const currentFolderId = useBookmarkStore((s) => s.currentFolderId)
  const selectedFolderId = useBookmarkStore((s) => s.selectedFolderId)
  const selectedLinkId = useBookmarkStore((s) => s.selectedLinkId)

  // 1. Получаем содержимое текущего уровня для первого столбца
  const currentFolder = currentFolderId
    ? findNodeById(bookmarks, currentFolderId)
    : null
  const levelChildren = currentFolder && currentFolder.type === 'folder'
    ? currentFolder.children
    : bookmarks

  // 2. Получаем содержимое для второго столбца
  const targetFolder = selectedFolderId
    ? findNodeById(bookmarks, selectedFolderId)
    : currentFolder

  // Если выбрана конкретная папка, показываем её детей, иначе детей текущего уровня
  const displayChildren = targetFolder && targetFolder.type === 'folder'
    ? targetFolder.children
    : levelChildren

  // 👇 ДОБАВЛЯЕМ СОРТИРОВКУ 👇
  // Создаем копию массива через [...displayChildren], 
  // потому что .sort() мутирует исходный массив, а данные в Zustand мутировать нельзя!
  const sortedChildren = [...displayChildren].sort((a, b) => {
    // Папки всегда выше ссылок
    if (a.type === 'folder' && b.type === 'link') return -1;
    if (a.type === 'link' && b.type === 'folder') return 1;
    // Если типы одинаковые — оставляем как было
    return 0;
  });

  if (bookmarks.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t('Загрузите файл выше, чтобы начать.')}
      </p>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">

        {/* Столбец 1: папки текущего уровня */}
        <div className="border border-border rounded-lg bg-surface overflow-y-auto">
          <FolderColumn
            nodes={levelChildren.filter((n) => n.type === 'folder')}
            selectedFolderId={selectedFolderId}
          />
        </div>

        {/* Столбец 2: содержимое выбранной папки (используем отсортированный массив) */}
        <div className="border border-border rounded-lg bg-surface overflow-y-auto">
          <LinkColumn
            nodes={sortedChildren}
            selectedLinkId={selectedLinkId}
          />
        </div>

        {/* Столбец 3: чекбоксы */}
        <div className="border border-border rounded-lg bg-surface overflow-y-auto">
          <FolderInspector selectedLinkId={selectedLinkId} />
        </div>
      </div>

      <BookmarkEditDrawer />
    </>
  )
}