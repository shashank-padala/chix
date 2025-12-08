'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Tone } from '@/lib/openai/generate'

const TONES: Tone[] = [
  'Neutral',
  'Professional',
  'Casual',
  'Sarcastic',
  'Viral / High-Hook',
  'Storytelling',
]

interface ToneSelectorProps {
  value?: Tone
  onValueChange: (value: Tone) => void
  disabled?: boolean
}

export function ToneSelector({ value, onValueChange, disabled }: ToneSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder="Select a tone" />
      </SelectTrigger>
      <SelectContent>
        {TONES.map((tone) => (
          <SelectItem key={tone} value={tone}>
            {tone}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

