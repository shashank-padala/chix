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
  'Blog Article': <FileText className="h-4 w-4" />,
  'Twitter Post': <MessageSquare className="h-4 w-4" />,
  'Twitter Thread': <MessageSquare className="h-4 w-4" />,
  'LinkedIn Post': <Linkedin className="h-4 w-4" />,
  'Instagram Caption': <Instagram className="h-4 w-4" />,
}

interface ChannelSelectorProps {
  value?: Channel
  onValueChange: (value: Channel) => void
  disabled?: boolean
}

export function ChannelSelector({ value, onValueChange, disabled }: ChannelSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {CHANNELS.map((channel) => {
        const isSelected = value === channel
        return (
          <button
            key={channel}
            type="button"
            onClick={() => !disabled && onValueChange(channel)}
            disabled={disabled}
            className={cn(
              "flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium text-sm",
              "hover:scale-105 active:scale-95",
              isSelected
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-md shadow-blue-500/20"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
            )}
          >
            {channelIcons[channel]}
            <span>{channel}</span>
          </button>
        )
      })}
    </div>
  )
}
