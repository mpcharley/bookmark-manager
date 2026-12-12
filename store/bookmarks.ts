// src/store/bookmarks.ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { BookmarkNode } from '@/types/bookmark'
import {
  findNodeById,
  findParentNode,
  findFoldersContaining,
  extractLinkFromAllFolders,
  addLinkToFolder,
  addFolderToTree,
  extractAllLinks,
  syncWithSitesFolder,
  groupLinksByDomain,
  removeLinkFromFolder,
  removeNodeById,
  updateNodeById,
  SITES_FOLDER_ID,
  applyLLMSorting,
} from '@/lib/tree-utils'

type BookmarkStore = {
  bookmarks: BookmarkNode[]
  currentFolderId: string | null
  selectedFolderId: string | null
  selectedLinkId: string | null
  editingLinkId: string | null
  // Экшены
  setBookmarks: (nodes: BookmarkNode[]) => void
  clearBookmarks: () => void
  setCurrentFolder: (id: string | null) => void
  setSelectedFolder: (id: string | null) => void
  setSelectedLink: (id: string | null) => void
  deleteNode: (id: string) => void
  toggleLinkInFolder: (linkId: string, folderId: string) => void
  resetLinkFolders: (linkId: string) => void
  groupByDomains: (sitesName: string, otherSitesName: string) => void
  syncWithSites: () => void
  setEditingLink: (id: string | null) => void
  updateBookmark: (id: string, updates: Partial<BookmarkNode>) => void
  addFolder: (parentId: string | null, title: string) => void
  goToParentLevel: () => void
  applyAISorting: (jsonString: string) => void
}

export const useBookmarkStore = create<BookmarkStore>()(
  devtools(
    (set, get) => ({
      bookmarks: [],
      currentFolderId: null,
      selectedFolderId: null,
      selectedLinkId: null,

      setBookmarks: (nodes) => set({ bookmarks: nodes, currentFolderId: null, selectedFolderId: null, selectedLinkId: null }),
      clearBookmarks: () => set({ bookmarks: [], currentFolderId: null, selectedFolderId: null, selectedLinkId: null }),
      setCurrentFolder: (id) => set({ currentFolderId: id, selectedFolderId: id, selectedLinkId: null }),
      setSelectedFolder: (id) => set({ selectedFolderId: id }),
      setSelectedLink: (id) => set({ selectedLinkId: id }),

      toggleLinkInFolder: (linkId, folderId) => {
        const state = get();
        const isCurrentlyChecked = findFoldersContaining(state.bookmarks, linkId).includes(folderId);

        if (isCurrentlyChecked) {
          // Если галочка стоит — убираем
          set({
            bookmarks: removeLinkFromFolder(state.bookmarks, linkId, folderId)
          }, false, 'toggleLinkInFolder/remove');
        } else {
          // Если галочки нет — добавляем
          const linkNode = findNodeById(state.bookmarks, linkId);
          if (linkNode && linkNode.type === 'link') {
            set({
              bookmarks: addLinkToFolder(state.bookmarks, linkNode, folderId)
            }, false, 'toggleLinkInFolder/add');
          }
        }
      },

      resetLinkFolders: (linkId) => {
        const state = get();

        // 1. Вытаскиваем ссылку отовсюду
        const { newNodes, extractedLink } = extractLinkFromAllFolders(state.bookmarks, linkId);

        // 2. Если ссылка нашлась, кладем её в корень (в конец списка)
        if (extractedLink) {
          set({
            bookmarks: [...newNodes, extractedLink],
            selectedLinkId: extractedLink.id // Оставляем её выделенной
          }, false, 'resetLinkFolders/toRoot');
        } else {
          // Если ссылка почему-то не нашлась (например, она уже в корне), ничего не делаем
          set({ bookmarks: newNodes }, false, 'resetLinkFolders/noop');
        }
      },

      groupByDomains: (sitesName, otherSitesName) => {
        const state = get()
        if (state.bookmarks.length === 0) return

        // 1. Сначала ОТДЕЛЯЕМ старое дерево от папки "Сайты" (если она есть)
        // Это уберет дубликаты ID и предотвратит сбор ссылок из старой папки "Сайты"
        const cleanBookmarks = state.bookmarks.filter(n => n.id !== SITES_FOLDER_ID)

        // 2. Собираем ссылки только из "чистого" оригинального дерева
        const allLinks = extractAllLinks(cleanBookmarks)

        // 3. Создаем новую папку "Сайты" с обновленной группировкой
        const sitesFolder = groupLinksByDomain(allLinks, sitesName, otherSitesName)

        // 4. Добавляем новую папку в корень
        set({
          bookmarks: [...cleanBookmarks, sitesFolder],
          currentFolderId: null,
          selectedFolderId: null,
          selectedLinkId: null
        }, false, 'groupByDomains/append')
      },


      deleteNode: (id) => {
        const state = get();
        set({
          bookmarks: removeNodeById(state.bookmarks, id),
          // Если удалили то, что было выбрано — сбрасываем фокус
          selectedLinkId: state.selectedLinkId === id ? null : state.selectedLinkId,
          selectedFolderId: state.selectedFolderId === id ? null : state.selectedFolderId,
          currentFolderId: state.currentFolderId === id ? null : state.currentFolderId,
        }, false, 'deleteNode');
      },


      syncWithSites: () => {
        const state = get()
        set({
          bookmarks: syncWithSitesFolder(state.bookmarks),
          // Сбрасываем выделение на всякий случай, 
          // так как выбранная ссылка могла быть удалена
          selectedLinkId: null,
          selectedFolderId: null,
          currentFolderId: null,
        }, false, 'syncWithSites')
      },


      editingLinkId: null,

      setEditingLink: (id) => set({ editingLinkId: id }),

      updateBookmark: (id, updates) => {
        set(
          (state) => ({ bookmarks: updateNodeById(state.bookmarks, id, updates) }),
          false,
          'updateBookmark'
        )
      },

      addFolder: (parentId, title) => {
        if (!title.trim()) return;

        const newFolder: BookmarkNode = {
          type: 'folder',
          id: crypto.randomUUID(),
          title: title.trim(),
          children: [],
          // Ставим текущую дату в Unix-формате
          addDate: String(Math.floor(Date.now() / 1000)),
        };

        set(
          (state) => ({
            bookmarks: addFolderToTree(state.bookmarks, parentId, newFolder),
          }),
          false,
          'addFolder'
        );
      },

      goToParentLevel: () => {
        const state = get();
        if (state.currentFolderId) {
          // Если мы внутри папки, ищем её родителя
          const parent = findParentNode(state.bookmarks, state.currentFolderId);
          const parentId = parent ? parent.id : null;

          set({
            currentFolderId: parentId,
            selectedFolderId: parentId,
            selectedLinkId: null
          }, false, 'goToParentLevel');
        } else {
          // Если мы на верхнем уровне, просто снимаем выделение
          set({ selectedFolderId: null }, false, 'clearSelectedFolder');
        }
      },

      applyAISorting: (jsonString) => {
        const state = get()
        const newTree = applyLLMSorting(state.bookmarks, jsonString)
        
        set({ 
          bookmarks: newTree,
          currentFolderId: null,
          selectedFolderId: null,
          selectedLinkId: null
        }, false, 'applyAISorting')
      },

      
    }),
    { name: 'BookmarkStore' }
  )
)