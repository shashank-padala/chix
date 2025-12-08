'use client'

import type { Channel } from '@/lib/openai/generate'
import { FileText, MessageSquare, Linkedin, Instagram } from 'lucide-react'
import { cn } from '@/lib/utils'

const CHANNELS: Channel[] = [
  'Blog Article',
  'Twitter Post',
  'Twitter Thread',
  'LinkedIn Post',
  'Instagram Caption',
]

const channelIcons: Record<Channel, React.ReactNode> = {
  'Blog Article': <FileText className="h-3 w-3 sm:h-4 sm:w-4" />,
  'Twitter Post': <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />,
  'Twitter Thread': <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />,
  'LinkedIn Post': <Linkedin className="h-3 w-3 sm:h-4 sm:w-4" />,
  'Instagram Caption': <Instagram className="h-3 w-3 sm:h-4 sm:w-4" />,
}

interface ChannelSelectorProps {
  value?: Channel
  onValueChange: (value: Channel) => void
  disabled?: boolean
}

export function ChannelSelector({ value, onValueChange, disabled }: ChannelSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 sm:gap-3">
      {CHANNELS.map((channel) => {
        const isSelected = value === channel
        return (
          <button
            key={channel}
            type="button"
            onClick={() => !disabled && onValueChange(channel)}
            disabled={disabled}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border-2 transition-all duration-200 font-medium text-xs sm:text-sm touch-manipulation min-h-[44px]",
              "active:scale-95",
              isSelected
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-md shadow-blue-500/20"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 active:border-slate-300 dark:active:border-slate-700"
            )}
          >
            {channelIcons[channel]}
            <span className="whitespace-nowrap">{channel}</span>
          </button>
        )
      })}
    </div>
  )
}
