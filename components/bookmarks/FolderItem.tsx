// src/components/bookmarks/FolderItem.tsx
'use client'

import ListItem from "./ListItem"
import type { BookmarkNode } from "@/types/bookmark"

type FolderItemProps = {
  node: BookmarkNode
  isActive: boolean
  onClick: () => void
  onDelete?: () => void
  onAdd?: () => void 
}

export default function FolderItem({ node, isActive, onClick, onDelete, onAdd }: FolderItemProps) {
  return (
    <ListItem isActive={isActive} onClick={onClick} onDelete={onDelete} onAdd={onAdd}> 
      {node.type === 'folder' && node.isPersonalToolbar ? '📌' : '📁'} {node.title}
    </ListItem>
  )
}