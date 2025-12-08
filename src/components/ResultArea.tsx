'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Copy, RefreshCw, Check } from 'lucide-react'
import type { Channel, Tone } from '@/lib/openai/generate'

interface ResultAreaProps {
  content: string | null
  channel?: Channel
  tone?: Tone
  onRegenerate?: () => void
  onContentChange?: (content: string) => void
  loading?: boolean
}

export function ResultArea({
  content,
  channel,
  tone,
  onRegenerate,
  onContentChange,
  loading,
}: ResultAreaProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!content) return
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (!content && !loading) {
    return null
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {(channel || tone) && (
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Generated for:</span>
          {channel && (
            <span className="px-2 py-1 rounded-md bg-primary/10 text-primary font-medium text-xs sm:text-sm">
              {channel}
            </span>
          )}
          {channel && tone && <span>·</span>}
          {tone && (
            <span className="px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-medium text-xs sm:text-sm">
              {tone}
            </span>
          )}
        </div>
      )}
      <div className="space-y-2 sm:space-y-3">
        <Textarea
          value={content || ''}
          onChange={(e) => onContentChange?.(e.target.value)}
          placeholder="Generated content will appear here..."
          className="min-h-[200px] sm:min-h-[250px] resize-none text-sm sm:text-base leading-relaxed bg-muted/50"
          readOnly={!onContentChange}
        />
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!content || loading}
            className="flex-1 min-h-[44px] touch-manipulation"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </>
            )}
          </Button>
          {onRegenerate && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRegenerate}
              disabled={loading}
              className="flex-1 min-h-[44px] touch-manipulation"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
