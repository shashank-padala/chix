'use client'

import type { Tone } from '@/lib/openai/generate'
import { cn } from '@/lib/utils'

const TONES: Tone[] = [
  'Neutral',
  'Professional',
  'Casual',
  'Sarcastic',
  'Viral / High-Hook',
  'Storytelling',
]

const toneColors: Record<Tone, { dot: string; selected: string }> = {
  'Neutral': {
    dot: 'bg-slate-400',
    selected: 'border-slate-400 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-slate-400/20',
  },
  'Professional': {
    dot: 'bg-blue-500',
    selected: 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-blue-500/20',
  },
  'Casual': {
    dot: 'bg-green-500',
    selected: 'border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300 shadow-green-500/20',
  },
  'Sarcastic': {
    dot: 'bg-purple-500',
    selected: 'border-purple-500 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 shadow-purple-500/20',
  },
  'Viral / High-Hook': {
    dot: 'bg-orange-500',
    selected: 'border-orange-500 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 shadow-orange-500/20',
  },
  'Storytelling': {
    dot: 'bg-yellow-500',
    selected: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-300 shadow-yellow-500/20',
  },
}

interface ToneSelectorProps {
  value?: Tone
  onValueChange: (value: Tone) => void
  disabled?: boolean
}

export function ToneSelector({ value, onValueChange, disabled }: ToneSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {TONES.map((tone) => {
        const isSelected = value === tone
        const colors = toneColors[tone]
        return (
          <button
            key={tone}
            type="button"
            onClick={() => !disabled && onValueChange(tone)}
            disabled={disabled}
            className={cn(
              "flex items-center gap-2 px-4 py-3 rounded-full border-2 transition-all duration-200 font-medium text-sm",
              "hover:scale-105 active:scale-95",
              isSelected
                ? `border-current ${colors.selected} shadow-md`
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
            )}
          >
            <span className={cn("w-2 h-2 rounded-full", colors.dot)} />
            <span>{tone}</span>
          </button>
        )
      })}
    </div>
  )
}
