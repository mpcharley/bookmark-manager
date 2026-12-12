// src/components/bookmarks/AISortDrawer.tsx
'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBookmarkStore } from '@/store/bookmarks'
import { generateLLMPrompt } from '@/lib/tree-utils'
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetFooter 
} from "@/components/ui/sheet"
import { Copy, Check, Sparkles } from 'lucide-react'

export default function AISortDrawer({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation()
  const bookmarks = useBookmarkStore((s) => s.bookmarks)
  const applyAISorting = useBookmarkStore((s) => s.applyAISorting)

  const [copied, setCopied] = useState(false)
  const [jsonInput, setJsonInput] = useState('')

  const promptText = generateLLMPrompt(bookmarks)

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApply = () => {
    if (!jsonInput.trim()) return
    applyAISorting(jsonInput)
    onOpenChange(false) // Закрываем шторку
    setJsonInput('') // Очищаем поле
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-surface border-border flex flex-col h-full sm:max-w-xl w-full p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle className="text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {t('AI Сортировка')}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Шаг 1 */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-2">1. {t('Скопируйте промпт для LLM')}</h3>
            <div className="relative">
              <textarea
                readOnly
                value={promptText}
                className="w-full h-32 bg-background border border-input rounded-md p-3 text-xs text-muted-foreground font-mono resize-none focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-surface-hover hover:bg-border text-foreground text-xs font-medium rounded transition-colors"
              >
                {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                {copied ? t('Скопировано') : t('Копировать')}
              </button>
            </div>
          </div>

          {/* Шаг 2 */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-2">2. {t('Вставьте ответ от LLM (JSON)')}</h3>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={t('placeholder_llm_json')}
              className="w-full h-64 bg-background border border-input rounded-md p-3 text-sm text-foreground font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <SheetFooter className="border-t border-border px-6 py-4 flex-col sm:flex-col gap-2 mt-auto">
          <button 
            onClick={handleApply}
            disabled={!jsonInput.trim()}
            className="w-full bg-primary text-primary-foreground hover:opacity-90 px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
          >
            {t('Применить структуру')}
          </button>
          <button 
            onClick={() => onOpenChange(false)}
            className="w-full bg-surface-hover text-foreground hover:bg-border px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            {t('Отмена')}
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}