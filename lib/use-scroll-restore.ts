// src/lib/use-scroll-restore.ts
'use client'

import { useEffect, useRef } from 'react'

const scrollPositions = new Map<string, number>()

export function useScrollRestore(key: string, isVisible: boolean = true) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Восстанавливаем, только если элемент виден
    if (isVisible && ref.current) {
      const savedPosition = scrollPositions.get(key) || 0
      const timer = setTimeout(() => {
        if (ref.current) {
          ref.current.scrollTop = savedPosition
        }
      }, 10)
      return () => clearTimeout(timer)
    }
  }, [key, isVisible]) // 👈 Добавили isVisible в зависимости

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    scrollPositions.set(key, e.currentTarget.scrollTop)
  }

  return { ref, onScroll }
}