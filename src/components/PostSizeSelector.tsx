'use client'

import type { PostSize } from '@/lib/openai/generate'
import { FileText, AlignLeft, FileText as FileTextLong } from 'lucide-react'
import { cn } from '@/lib/utils'

const SIZES: PostSize[] = [
  'Short',
  'Medium',
  'Long',
]

const sizeIcons: Record<PostSize, React.ReactNode> = {
  'Short': <AlignLeft className="h-3 w-3 sm:h-4 sm:w-4" />,
  'Medium': <FileText className="h-3 w-3 sm:h-4 sm:w-4" />,
  'Long': <FileTextLong className="h-3 w-3 sm:h-4 sm:w-4" />,
}

const sizeDescriptions: Record<PostSize, string> = {
  'Short': 'Brief & concise',
  'Medium': 'Balanced length',
  'Long': 'Detailed & comprehensive',
}

interface PostSizeSelectorProps {
  value?: PostSize
  onValueChange: (value: PostSize) => void
  disabled?: boolean
}

export function PostSizeSelector({ value, onValueChange, disabled }: PostSizeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 sm:gap-3">
      {SIZES.map((size) => {
        const isSelected = value === size
        return (
          <button
            key={size}
            type="button"
            onClick={() => !disabled && onValueChange(size)}
            disabled={disabled}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border-2 transition-all duration-200 font-medium text-xs sm:text-sm touch-manipulation min-h-[44px]",
              "active:scale-95",
              isSelected
                ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 shadow-md shadow-purple-500/20"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 active:border-slate-300 dark:active:border-slate-700"
            )}
          >
            {sizeIcons[size]}
            <div className="flex flex-col items-start">
              <span className="whitespace-nowrap">{size}</span>
              <span className="text-[10px] sm:text-xs opacity-70 hidden sm:block">{sizeDescriptions[size]}</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

