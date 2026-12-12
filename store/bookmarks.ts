// src/store/bookmarks.ts

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { BookmarkNode } from '@/types/bookmark'
import { generateId } from '@/lib/uuid';

import {
  findNodeById,
  findParentNode,
  addFolderToTree,
  extractAllLinks,
  syncWithSitesFolder,
  groupLinksByDomain,
  removeNodeById,
  updateNodeById,
  SITES_FOLDER_ID,
  applyLLMSorting,
  moveNodesToFolder,
} from '@/lib/tree-utils'

type BookmarkStore = {
  bookmarks: BookmarkNode[]
  currentFolderId: string | null
  selectedFolderId: string | null
  selectedNodeIds: string[]
  editingLinkId: string | null
  lastMoveSnapshot: BookmarkNode[] | null

  // Экшены
  setBookmarks: (nodes: BookmarkNode[]) => void
  clearBookmarks: () => void
  setCurrentFolder: (id: string | null) => void
  setSelectedFolder: (id: string | null) => void
  toggleNodeSelection: (id: string) => void 
  moveSelectedNodes: (targetFolderId: string | null) => void 
  undoMove: () => void 
  deleteNode: (id: string) => void
  groupByDomains: (sitesName: string, otherSitesName: string) => void
  syncWithSites: () => void
  setEditingLink: (id: string | null) => void
  updateBookmark: (id: string, updates: Partial<BookmarkNode>) => void
  addFolder: (parentId: string | null, title: string) => void
  goToParentLevel: () => void
  applyAISorting: (jsonString: string) => void
  setSelectedNodes: (ids: string[]) => void
}

export const useBookmarkStore = create<BookmarkStore>()(
  devtools(
    (set, get) => ({
      bookmarks: [],
      currentFolderId: null,
      selectedFolderId: null,
      selectedNodeIds: [],
      editingLinkId: null,
      lastMoveSnapshot: null,

      setBookmarks: (nodes) => set({ bookmarks: nodes, currentFolderId: null, selectedFolderId: null, selectedNodeIds: [], lastMoveSnapshot: null }),
      clearBookmarks: () => set({ bookmarks: [], currentFolderId: null, selectedFolderId: null, selectedNodeIds: [], lastMoveSnapshot: null }),

      setCurrentFolder: (id) => set({
        currentFolderId: id,
        selectedFolderId: id,
        selectedNodeIds: [], // Сбрасываем выбор при переходе
        lastMoveSnapshot: null
      }),

      setSelectedFolder: (id) => set({ selectedFolderId: id }),

      toggleNodeSelection: (id) => set((state) => {
        const isSelected = state.selectedNodeIds.includes(id)
        return {
          selectedNodeIds: isSelected
            ? state.selectedNodeIds.filter(x => x !== id)
            : [...state.selectedNodeIds, id],
          lastMoveSnapshot: null, // Любое новое действие стирает историю Undo
        }
      }),

      moveSelectedNodes: (targetFolderId) => {
        const state = get()
        if (state.selectedNodeIds.length === 0) return

        const snapshot = structuredClone(state.bookmarks) // Сохраняем копию для Undo
        const newBookmarks = moveNodesToFolder(state.bookmarks, state.selectedNodeIds, targetFolderId)

        set({
          bookmarks: newBookmarks,
          selectedNodeIds: [], // Очищаем выбор после перемещения
          lastMoveSnapshot: snapshot,
        }, false, 'moveSelectedNodes')
      },

      undoMove: () => {
        const state = get()
        if (!state.lastMoveSnapshot) return
        set({ bookmarks: state.lastMoveSnapshot, lastMoveSnapshot: null }, false, 'undoMove')
      },

      deleteNode: (id) => {
        const state = get()
        set({
          bookmarks: removeNodeById(state.bookmarks, id),
          selectedNodeIds: state.selectedNodeIds.filter(x => x !== id),
          selectedFolderId: state.selectedFolderId === id ? null : state.selectedFolderId,
          currentFolderId: state.currentFolderId === id ? null : state.currentFolderId,
        }, false, 'deleteNode')
      },

      groupByDomains: (sitesName, otherSitesName) => {
        const state = get()
        if (state.bookmarks.length === 0) return
        const cleanBookmarks = state.bookmarks.filter(n => n.id !== SITES_FOLDER_ID)
        const allLinks = extractAllLinks(cleanBookmarks)
        const sitesFolder = groupLinksByDomain(allLinks, sitesName, otherSitesName)
        set({
          bookmarks: [...cleanBookmarks, sitesFolder],
          currentFolderId: null,
          selectedFolderId: null,
          selectedNodeIds: [],
          lastMoveSnapshot: null
        }, false, 'groupByDomains/append')
      },

      syncWithSites: () => {
        const state = get()
        set({
          bookmarks: syncWithSitesFolder(state.bookmarks),
          selectedNodeIds: [],
          selectedFolderId: null,
          currentFolderId: null,
          lastMoveSnapshot: null
        }, false, 'syncWithSites')
      },

      setEditingLink: (id) => set({ editingLinkId: id }),

      updateBookmark: (id, updates) => {
        set(
          (state) => ({ bookmarks: updateNodeById(state.bookmarks, id, updates) }),
          false,
          'updateBookmark'
        )
      },

      addFolder: (parentId, title) => {
        if (!title.trim()) return
        const newFolder: BookmarkNode = {
          type: 'folder',
          id: generateId(),
          title: title.trim(),
          children: [],
          addDate: String(Math.floor(Date.now() / 1000)),
        }
        set(
          (state) => ({ bookmarks: addFolderToTree(state.bookmarks, parentId, newFolder) }),
          false,
          'addFolder'
        )
      },

      goToParentLevel: () => {
        const state = get()
        if (state.currentFolderId) {
          const parent = findParentNode(state.bookmarks, state.currentFolderId)
          const parentId = parent ? parent.id : null
          set({
            currentFolderId: parentId,
            selectedFolderId: parentId,
            selectedNodeIds: [],
            lastMoveSnapshot: null
          }, false, 'goToParentLevel')
        } else {
          set({ selectedFolderId: null, selectedNodeIds: [], lastMoveSnapshot: null }, false, 'clearSelectedFolder')
        }
      },

      applyAISorting: (jsonString) => {
        const state = get()
        const newTree = applyLLMSorting(state.bookmarks, jsonString)
        set({
          bookmarks: newTree,
          currentFolderId: null,
          selectedFolderId: null,
          selectedNodeIds: [],
          lastMoveSnapshot: null
        }, false, 'applyAISorting')
      },

      setSelectedNodes: (ids) => set({
        selectedNodeIds: ids,
        lastMoveSnapshot: null // Сбрасываем Undo при новом выборе
      }),
    }),
    { name: 'BookmarkStore' }
  )
)