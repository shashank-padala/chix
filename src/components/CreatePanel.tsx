'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ChannelSelector } from '@/components/ChannelSelector'
import { ToneSelector } from '@/components/ToneSelector'
import { ResultArea } from '@/components/ResultArea'
import type { Channel, Tone } from '@/lib/openai/generate'
import { Loader2, Sparkles as SparklesIcon } from 'lucide-react'

interface CreatePanelProps {
  onGenerate: (context: string, channel: Channel, tone: Tone) => Promise<string>
  onAuthRequired?: () => void
  initialContext?: string
  initialChannel?: Channel
  initialTone?: Tone
}

export function CreatePanel({
  onGenerate,
  onAuthRequired,
  initialContext = '',
  initialChannel,
  initialTone,
}: CreatePanelProps) {
  const { user } = useAuth()
  const [context, setContext] = useState(initialContext)
  const [channel, setChannel] = useState<Channel | undefined>(initialChannel)
  const [tone, setTone] = useState<Tone | undefined>(initialTone)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasAutoRetriedRef = useRef(false)
  const prevUserRef = useRef(user)

  // Update state when initial values change (e.g., from pending generation)
  useEffect(() => {
    if (initialContext) {
      setContext(initialContext)
    }
    if (initialChannel) {
      setChannel(initialChannel)
    }
    if (initialTone) {
      setTone(initialTone)
    }
  }, [initialContext, initialChannel, initialTone])

  // Auto-retry generation after authentication
  useEffect(() => {
    const wasNotAuthenticated = !prevUserRef.current
    const isNowAuthenticated = !!user
    const hasPendingGeneration = context && channel && tone && !generatedContent

    if (wasNotAuthenticated && isNowAuthenticated && hasPendingGeneration && !hasAutoRetriedRef.current && !loading) {
      hasAutoRetriedRef.current = true
      setTimeout(() => {
        handleGenerate()
      }, 300)
    }

    prevUserRef.current = user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, context, channel, tone, generatedContent, loading])

  const handleGenerate = async () => {
    if (!context.trim()) {
      setError('Please enter some context')
      return
    }
    if (!channel) {
      setError('Please select a channel')
      return
    }
    if (!tone) {
      setError('Please select a tone')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const content = await onGenerate(context, channel, tone)
      setGeneratedContent(content)
      hasAutoRetriedRef.current = false
    } catch (err: any) {
      setError(err.message || 'Failed to generate content. Please try again.')
      hasAutoRetriedRef.current = false
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!context || !channel || !tone) return
    await handleGenerate()
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-3">
          <SparklesIcon className="h-5 w-5 text-primary" />
          <h3 className="text-2xl font-bold">Create Your Content</h3>
        </div>
        <p className="text-muted-foreground">
          Share your thoughts and watch them transform into polished content
        </p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="context" className="text-base font-medium">
            Your Thoughts
          </Label>
          <Textarea
            id="context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Type your raw thoughts here... messy is totally okay. We'll polish it for you."
            className="min-h-[180px] resize-none text-base"
            disabled={loading}
          />
          <p className="text-sm text-muted-foreground">
            Don't worry about formatting. Just dump your ideas and we'll handle the rest.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="channel" className="text-base font-medium">
              Platform
            </Label>
            <ChannelSelector
              value={channel}
              onValueChange={setChannel}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tone" className="text-base font-medium">
              Tone & Vibe
            </Label>
            <ToneSelector
              value={tone}
              onValueChange={setTone}
              disabled={loading}
            />
          </div>
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-4 rounded-lg border border-destructive/20">
            {error}
          </div>
        )}

        <Button
          onClick={handleGenerate}
          disabled={loading || !context.trim() || !channel || !tone}
          className="w-full h-12 text-base font-semibold"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Generating your content...
            </>
          ) : (
            <>
              <SparklesIcon className="h-5 w-5 mr-2" />
              Generate Content
            </>
          )}
        </Button>

        {generatedContent && (
          <div className="mt-8 pt-8 border-t border-border">
            <ResultArea
              content={generatedContent}
              channel={channel}
              tone={tone}
              onRegenerate={handleRegenerate}
              onContentChange={setGeneratedContent}
              loading={loading}
            />
          </div>
        )}
      </div>
    </div>
  )
}
