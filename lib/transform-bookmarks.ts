// src/lib/transform-bookmarks.ts
import { BookmarkNode } from '@/types/bookmark'
import { generateId } from './uuid';

export function transformBookmarks(htmlString: string): BookmarkNode[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlString, 'text/html')
  
  // Находим самый первый <DL> (корень закладок)
  const rootDl = doc.querySelector('DL')
  if (!rootDl) return []

  return parseDl(rootDl)
}

function parseDl(dlElement: Element): BookmarkNode[] {
  const nodes: BookmarkNode[] = []
  // Проходим по всем прямым потомкам <DL> (это будут <DT>)
  const children = Array.from(dlElement.children).filter(el => el.tagName === 'DT')

  for (const dt of children) {
    const h3 = dt.querySelector(':scope > H3')
    const a = dt.querySelector(':scope > A')
    const nestedDl = dt.querySelector(':scope > DL')

    if (a) {
      // Это ссылка
      nodes.push({
        type: 'link',
        id: generateId(),
        title: a.textContent || 'Без названия',
        url: a.getAttribute('HREF') || '',
        addDate: a.getAttribute('ADD_DATE') || undefined,
        icon: a.getAttribute('ICON') || undefined,
      })
    } else if (h3) {
      // Это папка
      nodes.push({
        type: 'folder',
        id: generateId(),
        title: h3.textContent || 'Без названия',
        addDate: h3.getAttribute('ADD_DATE') || undefined,
        lastModified: h3.getAttribute('LAST_MODIFIED') || undefined,
        isPersonalToolbar: h3.getAttribute('PERSONAL_TOOLBAR_FOLDER') === 'true',
        children: nestedDl ? parseDl(nestedDl) : [],
      })
    }
  }

  return nodes
}