// src/components/bookmarks/BookmarkWorkspace.tsx
'use client'

import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { findNodeById } from '@/lib/tree-utils'
import FolderColumn from './FolderColumn'
import LinkColumn from './LinkColumn'
import FolderInspector from './FolderInspector'
import BookmarkEditDrawer from './BookmarkEditDrawer'
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { FolderCheck } from 'lucide-react'

export default function BookmarkWorkspace() {
  const { t } = useTranslation()
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const currentFolderId = useBookmarkStore((s) => s.currentFolderId)
  const selectedFolderId = useBookmarkStore((s) => s.selectedFolderId)
  const selectedLinkId = useBookmarkStore((s) => s.selectedLinkId)

  const currentFolder = currentFolderId ? findNodeById(bookmarks, currentFolderId) : null
  const levelChildren = currentFolder && currentFolder.type === 'folder' ? currentFolder.children : bookmarks
  const targetFolder = selectedFolderId ? findNodeById(bookmarks, selectedFolderId) : currentFolder
  const displayChildren = targetFolder && targetFolder.type === 'folder' ? targetFolder.children : levelChildren

  const sortedChildren = [...displayChildren].sort((a, b) => {
    if (a.type === 'folder' && b.type === 'link') return -1;
    if (a.type === 'link' && b.type === 'folder') return 1;
    return 0;
  });

  if (bookmarks.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('Загрузите файл выше, чтобы начать.')}</p>
  }

  return (
    <>
      {/* 👇 Добавили min-h-0 для правильного расчета высоты */}
      <div className="flex flex-col md:grid md:grid-cols-3 gap-6 h-full min-h-0">
        
        {/* Столбец 1: Папки */}
        {/* 👇 Заменили overflow-y-auto на flex flex-col min-h-0 h-full */}
        <div className={`border border-border rounded-lg bg-surface flex flex-col min-h-0 h-full ${selectedFolderId ? 'hidden md:flex' : 'flex'}`}>
          <FolderColumn
            nodes={levelChildren.filter((n) => n.type === 'folder')}
            selectedFolderId={selectedFolderId}
            currentFolderId={currentFolderId}
            isVisible={!selectedFolderId} // 👈 Передаем видимость
          />
        </div>

        {/* Столбец 2: Содержимое */}
        <div className={`border border-border rounded-lg bg-surface flex flex-col min-h-0 h-full ${!selectedFolderId ? 'hidden md:flex' : 'flex'}`}>
          <LinkColumn
            nodes={sortedChildren}
            selectedLinkId={selectedLinkId}
            folderId={targetFolder?.id || 'root'}
            isVisible={!!selectedFolderId} // 👈 Передаем видимость
          />
        </div>

        {/* Столбец 3: Инспектор */}
        <div className="hidden md:flex flex-col min-h-0 h-full border border-border rounded-lg bg-surface">
          <FolderInspector selectedLinkId={selectedLinkId} />
        </div>

        {/* Мобильная версия Инспектора */}
        {selectedLinkId && (
          <div className="md:hidden fixed bottom-4 right-4 z-50">
            <Sheet>
              <SheetTrigger className="rounded-full shadow-lg h-14 w-14 p-0 flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 transition-colors outline-none">
                <span className="text-xl">
                  <FolderCheck></FolderCheck>
                </span>
              </SheetTrigger>
              
              <SheetContent 
                side="bottom" 
                className="h-[80vh] max-h-[80vh] flex flex-col p-0 overflow-hidden bg-surface rounded-t-xl border-t border-border"
              >
                <div className="flex-1 flex flex-col min-h-0 pt-12 px-2 pb-2">
                   <FolderInspector selectedLinkId={selectedLinkId} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        )}
      </div>

      <BookmarkEditDrawer />
    </>
  )
}