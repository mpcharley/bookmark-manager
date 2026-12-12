// src/lib/tree-utils.ts

import { BookmarkNode, BookmarkLink } from '@/types/bookmark'

export const SITES_FOLDER_ID = 'sites-folder-id'

// Найти узел по ID (рекурсивно)
export function findNodeById(nodes: BookmarkNode[], id: string): BookmarkNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.type === 'folder') {
      const found = findNodeById(node.children, id)
      if (found) return found
    }
  }
  return null
}

// Найти все папки, в которых напрямую лежит закладка с указанным ID
export function findFoldersContaining(nodes: BookmarkNode[], linkId: string): string[] {
  const result: string[] = []

  for (const node of nodes) {
    if (node.type === 'folder') {
      // Проверяем, лежит ли ссылка прямо в этой папке
      const hasLink = node.children.some((c) => c.id === linkId)
      if (hasLink) {
        result.push(node.id)
      }
      // Рекурсивно идём глубже
      result.push(...findFoldersContaining(node.children, linkId))
    }
  }

  return result
}

// Получить плоский список всех папок с их путём (для третьего столбца)
export type FlatFolder = { id: string; title: string; path: string[] }

export function flattenFolders(
  nodes: BookmarkNode[],
  path: string[] = [],
  excludeFolderId?: string
): FlatFolder[] {
  const result: FlatFolder[] = []

  for (const node of nodes) {
    if (node.type === 'folder') {
      // Если это та самая папка (или её потомок) — пропускаем её и идём дальше
      if (excludeFolderId && node.id === excludeFolderId) {
        continue
      }

      result.push({ id: node.id, title: node.title, path })
      result.push(...flattenFolders(node.children, [...path, node.title], excludeFolderId))
    }
  }

  return result
}

export function extractLinkFromAllFolders(
  nodes: BookmarkNode[],
  linkId: string
): { newNodes: BookmarkNode[]; extractedLink: BookmarkNode | null } {
  let extractedLink: BookmarkNode | null = null;

  function recursiveExtract(currentNodes: BookmarkNode[]): BookmarkNode[] {
    return currentNodes
      .map((node) => {
        if (node.type === 'link') {
          if (node.id === linkId) {
            extractedLink = node; // Запоминаем саму ссылку
            return null; // Удаляем из текущего массива
          }
          return node;
        }

        // Если это папка
        return {
          ...node,
          children: recursiveExtract(node.children),
        };
      })
      .filter((node): node is BookmarkNode => node !== null);
  }

  const newNodes = recursiveExtract(nodes);
  return { newNodes, extractedLink };
}

// 2. Удалить закладку ИЗ КОНКРЕТНОЙ папки
export function removeLinkFromFolder(
  nodes: BookmarkNode[],
  linkId: string,
  targetFolderId: string
): BookmarkNode[] {
  return nodes.map((node) => {
    if (node.type === 'folder') {
      if (node.id === targetFolderId) {
        // Нашли нужную папку — удаляем из её детей
        return {
          ...node,
          children: node.children.filter((child) => child.id !== linkId),
        };
      }
      // Если не эта папка, идём глубже
      return {
        ...node,
        children: removeLinkFromFolder(node.children, linkId, targetFolderId),
      };
    }
    return node;
  });
}

// 3. Добавить закладку В КОНКРЕТНУЮ папку
export function addLinkToFolder(
  nodes: BookmarkNode[],
  linkToAdd: BookmarkNode,
  targetFolderId: string
): BookmarkNode[] {
  return nodes.map((node) => {
    if (node.type === 'folder') {
      if (node.id === targetFolderId) {
        // Нашли нужную папку — добавляем в конец её детей
        // Важно: мы клонируем ссылку, чтобы у неё был тот же ID, но это новый объект в дереве
        return {
          ...node,
          children: [...node.children, linkToAdd],
        };
      }
      // Если не эта папка, идём глубже
      return {
        ...node,
        children: addLinkToFolder(node.children, linkToAdd, targetFolderId),
      };
    }
    return node;
  });
}

// Находит родительскую папку для указанного узла
export function findParentNode(nodes: BookmarkNode[], targetId: string): BookmarkNode | null {
  // Проверяем, не является ли targetId одним из корневых узлов
  if (nodes.some(node => node.id === targetId)) {
    return null; // Если он в корне, родителя нет
  }

  for (const node of nodes) {
    if (node.type === 'folder') {
      if (node.children.some((child) => child.id === targetId)) {
        return node;
      }
      const found = findParentNode(node.children, targetId);
      if (found) return found;
    }
  }
  return null;
}

// Возвращает домен (с поддоменами), или null, если URL невалидный
export function extractDomain(url: string): string | null {
  try {
    const parsed = new URL(url)
    // hostname вернет 'sub.domain.zone' или 'domain.zone'
    return parsed.hostname
  } catch {
    return null // Если URL битый (например, javascript:void(0))
  }
}

// Собирает все ссылки из дерева в плоский массив
export function extractAllLinks(nodes: BookmarkNode[]): BookmarkLink[] {
  const links: BookmarkLink[] = []
  for (const node of nodes) {
    if (node.type === 'link') {
      links.push(node) // TypeScript теперь знает, что node — это BookmarkLink
    } else {
      links.push(...extractAllLinks(node.children))
    }
  }
  return links
}

// Группирует массив ссылок по доменам и создает структуру Сайты -> Домен -> Ссылки
export function groupLinksByDomain(
  allLinks: BookmarkNode[],
  sitesName: string,
  otherSitesName: string
): BookmarkNode {
  const domainMap = new Map<string, BookmarkNode[]>()

  for (const link of allLinks) {
    if (link.type !== 'link') continue;
    const domain = extractDomain(link.url) || otherSitesName
    if (!domainMap.has(domain)) {
      domainMap.set(domain, [])
    }
    const newLink = {
      ...link,
      id: crypto.randomUUID(),
    }
    domainMap.get(domain)!.push(newLink)
  }

  const domainFolders: BookmarkNode[] = []
  const sortedDomains = Array.from(domainMap.keys()).sort()

  for (const domain of sortedDomains) {
    domainFolders.push({
      type: 'folder',
      id: crypto.randomUUID(),
      title: domain,
      children: domainMap.get(domain)!,
    })
  }

  return {
    type: 'folder',
    id: SITES_FOLDER_ID,
    title: sitesName, // 👈 Используем переданное имя
    children: domainFolders,
  }
}

// Рекурсивно удаляет узел по ID (и всех его потомков)
export function removeNodeById(nodes: BookmarkNode[], nodeId: string): BookmarkNode[] {
  return nodes
    .filter((node) => node.id !== nodeId) // Удаляем совпадение на текущем уровне
    .map((node) => {
      if (node.type === 'folder') {
        // Идем глубже в папки
        return {
          ...node,
          children: removeNodeById(node.children, nodeId),
        };
      }
      return node;
    });
}

// Синхронизирует основное дерево с папкой "Сайты".
// Удаляет из основного дерева все ссылки, которых нет в папке "Сайты".
export function syncWithSitesFolder(nodes: BookmarkNode[]): BookmarkNode[] {
  // 1. Ищем папку по фиксированному ID
  const sitesFolder = nodes.find((n) => n.id === SITES_FOLDER_ID)
  if (!sitesFolder || sitesFolder.type !== 'folder') {
    // alert('Папка "Сайты" не найдена. Сначала нажмите "Разбить по сайтам".')
    return nodes
  }

  // 2. Собираем все URL, которые остались в "Сайтах"
  const validLinks = extractAllLinks(sitesFolder.children)
  const validUrls = new Set(validLinks.map((link) => link.url))

  // 3. Берем все узлы, КРОМЕ самой папки "Сайты"
  const otherNodes = nodes.filter((n) => n.id !== sitesFolder.id)

  // 4. Рекурсивно фильтруем основное дерево
  function filterTree(currentNodes: BookmarkNode[]): BookmarkNode[] {
    return currentNodes
      .map((node) => {
        if (node.type === 'link') {
          // Если URL ссылки есть в списке "Сайтов", оставляем, иначе удаляем (возвращаем null)
          return validUrls.has(node.url) ? node : null
        }

        // Если это папка, рекурсивно чистим её детей
        return {
          ...node,
          children: filterTree(node.children),
        }
      })
      // Убираем все null (удаленные ссылки)
      .filter((node): node is BookmarkNode => node !== null)
  }

  const cleanedOtherNodes = filterTree(otherNodes)

  // 5. Возвращаем очищенное дерево + нетронутую папку "Сайты"
  return [...cleanedOtherNodes, sitesFolder]
}

export function updateNodeById(
  nodes: BookmarkNode[],
  id: string,
  updates: Partial<BookmarkNode>
): BookmarkNode[] {
  return nodes.map((node) => {
    if (node.id === id) {
      // Объединяем старые данные с новыми
      return { ...node, ...updates } as BookmarkNode
    }
    if (node.type === 'folder') {
      return {
        ...node,
        children: updateNodeById(node.children, id, updates),
      }
    }
    return node
  })
}

export function addFolderToTree(
  nodes: BookmarkNode[],
  parentId: string | null,
  newFolder: BookmarkNode
): BookmarkNode[] {
  if (parentId === null) {
    return [...nodes, newFolder];
  }

  return nodes.map((node) => {
    if (node.type === 'folder') {
      if (node.id === parentId) {
        return {
          ...node,
          children: [...node.children, newFolder],
        };
      }
      return {
        ...node,
        children: addFolderToTree(node.children, parentId, newFolder),
      };
    }
    return node;
  });
}

// src/lib/tree-utils.ts

// ... твои существующие функции

// 1. Собирает уникальные домены и генерирует промпт для LLM
export function generateLLMPrompt(nodes: BookmarkNode[]): string {
  const allLinks = extractAllLinks(nodes);
  const domains = Array.from(new Set(allLinks.map(l => extractDomain(l.url)).filter(Boolean)));
  const domainList = domains.sort().join('\n');

  return `I have a list of website domains from my bookmarks. Please categorize them into logical folders (e.g., Email, Social, Work, Entertainment, Shopping, etc.).

Here is the list of domains:
${domainList}

INSTRUCTIONS:
1. Group these domains into logical categories.
2. Return ONLY a valid JSON object.
3. The keys should be the category names (folder names).
4. The values should be arrays of the exact domains from my list.
5. Do not include any markdown formatting (like \`\`\`json) or extra text, just the raw JSON.
6. If a domain doesn't fit well, put it in an "Other" category.

Example output format:
{
  "Email": ["mail.google.com", "mail.yandex.ru"],
  "Social": ["vk.com", "twitter.com"]
}`;
}

// 2. Применяет структуру от LLM к дереву
export function applyLLMSorting(nodes: BookmarkNode[], jsonString: string): BookmarkNode[] {
  try {
    // Очищаем строку от возможных markdown-оберток (```json ... ```)
    const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    const mapping: Record<string, string[]> = JSON.parse(cleanJson);

    const allLinks = extractAllLinks(nodes);
    const categorizedLinks = new Set<string>(); // Чтобы отслеживать, какие ссылки уже разобраны

    const newRootFolders: BookmarkNode[] = [];

    // Проходим по категориям из JSON
    for (const [folderName, domains] of Object.entries(mapping)) {
      const folderLinks: BookmarkNode[] = [];

      for (const link of allLinks) {
        if (link.type !== 'link') continue;
        const domain = extractDomain(link.url);
        
        // Если домен ссылки есть в списке этой категории
        if (domain && domains.includes(domain)) {
          folderLinks.push({ ...link, id: crypto.randomUUID() }); // Клонируем с новым ID
          categorizedLinks.add(link.id); // Помечаем, что ссылка использована
        }
      }

      if (folderLinks.length > 0) {
        newRootFolders.push({
          type: 'folder',
          id: crypto.randomUUID(),
          title: folderName,
          children: folderLinks,
        });
      }
    }

    // Все ссылки, которые LLM не распределил, кидаем в папку "Разное" (Other)
    const uncategorizedLinks = allLinks
      .filter(link => !categorizedLinks.has(link.id))
      .map(link => ({ ...link, id: crypto.randomUUID() }));

    if (uncategorizedLinks.length > 0) {
      newRootFolders.push({
        type: 'folder',
        id: crypto.randomUUID(),
        title: 'Разное',
        children: uncategorizedLinks,
      });
    }

    // Возвращаем новую корневую папку (или заменяем всё дерево)
    return [{
      type: 'folder',
      id: crypto.randomUUID(),
      title: 'AI Категории',
      children: newRootFolders,
    }];

  } catch (error) {
    console.error('Ошибка парсинга JSON от LLM:', error);
    alert('Не удалось прочитать ответ от LLM. Убедитесь, что вы вставили валидный JSON.');
    return nodes;
  }
}

export function moveNodesToFolder(
  nodes: BookmarkNode[],
  nodeIds: string[],
  targetFolderId: string | null
): BookmarkNode[] {
  const idsToMove = new Set(nodeIds);
  const extractedNodes: BookmarkNode[] = [];

  // 1. Извлекаем узлы
  function extract(currentNodes: BookmarkNode[]): BookmarkNode[] {
    return currentNodes
      .map((node) => {
        if (idsToMove.has(node.id)) {
          extractedNodes.push(node);
          return null;
        }
        if (node.type === 'folder') {
          return { ...node, children: extract(node.children) };
        }
        return node;
      })
      .filter((n): n is BookmarkNode => n !== null);
  }

  const treeWithoutNodes = extract(nodes);

  // 2. Если цель — корень
  if (targetFolderId === null) {
    return [...treeWithoutNodes, ...extractedNodes];
  }

  // 3. Если цель — конкретная папка
  function insert(currentNodes: BookmarkNode[]): BookmarkNode[] {
    return currentNodes.map((node) => {
      if (node.type === 'folder') {
        if (node.id === targetFolderId) {
          return {
            ...node,
            children: [...node.children, ...extractedNodes],
          };
        }
        return {
          ...node,
          children: insert(node.children),
        };
      }
      return node;
    });
  }

  return insert(treeWithoutNodes);
}