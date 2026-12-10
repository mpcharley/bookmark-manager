'use client'

import { useBookmarkStore } from '@/store/bookmarks'
import { BookmarksParser } from 'netscape-bookmark-parser'
import { transformBookmarks } from '@/lib/transform-bookmarks'
export default function BookmarkUploader() {
  const setBookmarks = useBookmarkStore((s) => s.setBookmarks)
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const html = await file.text()

    try {
      const parsedData = BookmarksParser.parse(html) // Возвращает объект, похожий на дерево

      const tree = transformBookmarks(parsedData)
      setBookmarks(tree)
      console.log('Дерево закладок:', JSON.stringify(tree, null, 2)) // ← используем tree, а не bookmarks

    } catch (error) {
      console.error('Ошибка парсинга:', error)
    }
  }

  return (
    <div className="p-4 border-2 border-dashed rounded-lg bg-white text-center">
      <input
        type="file"
        accept=".html"
        onChange={handleFileUpload}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
    </div>
  )
}