// src/components/bookmarks/ListItem.tsx
'use client'

import { ReactNode } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next' // <-- Добавили импорт

type ListItemProps = {
  children: ReactNode
  isActive?: boolean
  className?: string
  onClick?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onAdd?: () => void
}

export default function ListItem({ children, isActive, onClick, onEdit, onDelete, onAdd, className = '' }: ListItemProps) {
  const { t } = useTranslation() // <-- Инициализация

  return (
    <li className={`group flex items-center rounded transition-colors ${isActive ? 'bg-accent-bg' : 'hover:bg-surface-hover'
      } ${className}`}>

      <button
        onClick={onClick}
        className={`flex-1 text-left px-2 py-1.5 text-sm flex items-center gap-2 truncate ${isActive ? 'text-foreground font-medium' : 'text-foreground'
          }`}
      >
        {children}
      </button>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 flex items-center pr-1 gap-1">
        
        {onAdd && (
          <button
            onClick={(e) => { e.stopPropagation(); onAdd(); }}
            className="p-1.5 text-muted-foreground hover:text-primary hover:bg-border rounded-md transition-colors"
            title={t('Добавить вложенную папку')}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
        
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit()
            }}
            className="p-1.5 text-muted-foreground hover:text-primary hover:bg-border rounded-md transition-colors"
            title={t('Редактировать')}
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}
        
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
            title={t('Удалить')}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </li>
  )
}