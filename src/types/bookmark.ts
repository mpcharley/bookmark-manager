export type BookmarkNode = 
  | { 
      type: 'folder'; 
      id: string; 
      title: string; 
      children: BookmarkNode[]; 
      addDate?: string;
      lastModified?: string;
      isPersonalToolbar?: boolean; // <-- Флаг "Панель закладок"
    }
  | { 
      type: 'link'; 
      id: string; 
      title: string; 
      url: string; 
      icon?: string;
      addDate?: string;
    }

export type BookmarkLink = Extract<BookmarkNode, { type: 'link' }>

/*
{
  id: string
  title: string
  url?: string
  children?: BookmarkNode[]
}*/