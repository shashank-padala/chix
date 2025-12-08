'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Channel } from '@/lib/openai/generate'

const CHANNELS: Channel[] = [
  'Blog Article',
  'Twitter Post',
  'Twitter Thread',
  'LinkedIn Post',
  'Instagram Caption',
]

interface ChannelSelectorProps {
  value?: Channel
  onValueChange: (value: Channel) => void
  disabled?: boolean
}

export function ChannelSelector({ value, onValueChange, disabled }: ChannelSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder="Select a channel" />
      </SelectTrigger>
      <SelectContent>
        {CHANNELS.map((channel) => (
          <SelectItem key={channel} value={channel}>
            {channel}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

