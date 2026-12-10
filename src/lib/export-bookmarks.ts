// src/lib/export-bookmarks.ts
import { BookmarkNode } from '@/types/bookmark'

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// Генерация HTML строк
function generateNodes(nodes: BookmarkNode[], indent: string = '    '): string {
  let html = ''

  for (const node of nodes) {
    if (node.type === 'link') {
      const addDateAttr = node.addDate ? ` ADD_DATE="${node.addDate}"` : ''
      const iconAttr = node.icon ? ` ICON="${node.icon}"` : ''
      
      html += `${indent}<DT><A HREF="${escapeHtml(node.url)}"${addDateAttr}${iconAttr}>${escapeHtml(node.title)}</A>\n`
    } else if (node.type === 'folder') {
      const addDateAttr = node.addDate ? ` ADD_DATE="${node.addDate}"` : ''
      const lastModifiedAttr = node.lastModified ? ` LAST_MODIFIED="${node.lastModified}"` : ''
      const personalAttr = node.isPersonalToolbar ? ` PERSONAL_TOOLBAR_FOLDER="true"` : ''
      
      html += `${indent}<DT><H3${addDateAttr}${lastModifiedAttr}${personalAttr}>${escapeHtml(node.title)}</H3>\n`
      html += `${indent}<DL><p>\n`
      html += generateNodes(node.children, indent + '    ')
      html += `${indent}</DL><p>\n`
    }
  }

  return html
}

// 🆕 Функция подготовки дерева к экспорту
function prepareTreeForExport(nodes: BookmarkNode[]): BookmarkNode[] {
  let folderCounter = 1;
  let linkCounter = 1000; // Начинаем с 1000, чтобы точно быть больше папок

  function traverse(currentNodes: BookmarkNode[]): BookmarkNode[] {
    // 1. Сортируем: папки вверх, закладки вниз
    const sorted = [...currentNodes].sort((a, b) => {
      if (a.type === 'folder' && b.type === 'link') return -1;
      if (a.type === 'link' && b.type === 'folder') return 1;
      return 0;
    });

    // 2. Назначаем новые таймстампы
    return sorted.map((node) => {
      if (node.type === 'folder') {
        return {
          ...node,
          addDate: String(folderCounter++), // Папки: 1, 2, 3...
          children: traverse(node.children), // Рекурсивно идем внутрь
        };
      } else {
        return {
          ...node,
          // Закладки: 1000, 1001... 
          // (Если хочешь сохранить оригинальную дату закладки, если она больше 1000, 
          // можешь использовать Math.max(Number(node.addDate) || 0, 1000))
          addDate: String(linkCounter++), 
        };
      }
    });
  }

  return traverse(nodes);
}

export function exportToHtml(bookmarks: BookmarkNode[]): string {
  // 🆕 Подготавливаем дерево перед генерацией
  const preparedBookmarks = prepareTreeForExport(bookmarks);

  const header = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file.
     It will be read and overwritten.
     DO NOT EDIT! -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
`
  const footer = `</DL><p>\n`
  
  return header + generateNodes(preparedBookmarks) + footer
}