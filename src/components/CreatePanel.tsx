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
import { Loader2, Sparkles as SparklesIcon, Mic, Square } from 'lucide-react'
import { cn } from '@/lib/utils'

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
  const [isRecording, setIsRecording] = useState(false)
  const [isSpeechSupported, setIsSpeechSupported] = useState(false)
  const hasAutoRetriedRef = useRef(false)
  const prevUserRef = useRef(user)
  const recognitionRef = useRef<any>(null)
  const interimTranscriptRef = useRef('')

  // Check if speech recognition is supported
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      setIsSpeechSupported(!!SpeechRecognition)
    }
  }, [])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && isSpeechSupported) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsRecording(true)
        interimTranscriptRef.current = ''
      }

      recognition.onresult = (event: any) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' '
          } else {
            interimTranscript += transcript
          }
        }

        interimTranscriptRef.current = interimTranscript
        setContext((prev) => {
          const currentText = prev.trim()
          const newText = currentText ? `${currentText} ${finalTranscript}` : finalTranscript
          return newText.trim()
        })
      }

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        if (event.error === 'no-speech') {
          // User stopped speaking, that's okay
        } else if (event.error === 'audio-capture') {
          setError('No microphone found. Please check your microphone settings.')
        } else if (event.error === 'not-allowed') {
          setError('Microphone permission denied. Please allow microphone access.')
        } else {
          setError('Speech recognition error. Please try again.')
        }
        setIsRecording(false)
      }

      recognition.onend = () => {
        setIsRecording(false)
        // If there's interim text, add it to the context
        if (interimTranscriptRef.current) {
          setContext((prev) => {
            const currentText = prev.trim()
            const newText = currentText ? `${currentText} ${interimTranscriptRef.current}` : interimTranscriptRef.current
            return newText.trim()
          })
          interimTranscriptRef.current = ''
        }
      }

      recognitionRef.current = recognition
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {
          // Ignore errors when stopping
        }
      }
    }
  }, [isSpeechSupported])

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

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      try {
        recognitionRef.current.start()
      } catch (e) {
        console.error('Error starting recognition:', e)
        setError('Failed to start recording. Please try again.')
      }
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop()
      } catch (e) {
        console.error('Error stopping recognition:', e)
      }
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  return (
    <div className="space-y-8">
      {!generatedContent && (
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 mb-4 shadow-lg shadow-blue-500/25">
            <SparklesIcon className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Ready to create</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Enter your thoughts below, pick a channel and tone, then hit generate to see magic happen.
          </p>
        </div>
      )}

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="context" className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Your Thoughts
            </Label>
            {isSpeechSupported && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleRecording}
                disabled={loading}
                className={cn(
                  "gap-2",
                  isRecording && "bg-red-50 dark:bg-red-950/20 border-red-500 text-red-600 dark:text-red-400 animate-pulse"
                )}
              >
                {isRecording ? (
                  <>
                    <Square className="h-4 w-4" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Voice Input
                  </>
                )}
              </Button>
            )}
          </div>
          <div className="relative">
            <Textarea
              id="context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Dump your thoughts here... messy is okay. What happened today? What are you thinking about? What do you want to share?"
              className="min-h-[200px] resize-none text-base bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-blue-500 focus:ring-blue-500/20 pr-12"
              disabled={loading}
            />
            {isRecording && (
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs text-red-600 dark:text-red-400 font-medium">Recording...</span>
              </div>
            )}
          </div>
          {isSpeechSupported && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              💡 Tip: Click "Voice Input" to speak your thoughts instead of typing
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="channel" className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Channel
          </Label>
          <ChannelSelector
            value={channel}
            onValueChange={setChannel}
            disabled={loading || isRecording}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tone" className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Tone / Vibe
          </Label>
          <ToneSelector
            value={tone}
            onValueChange={setTone}
            disabled={loading || isRecording}
          />
        </div>

        {error && (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-4 rounded-xl border border-red-200 dark:border-red-900/50">
            {error}
          </div>
        )}

        <Button
          onClick={handleGenerate}
          disabled={loading || !context.trim() || !channel || !tone || isRecording}
          className="w-full h-14 text-base font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200"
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
              Generate Post
            </>
          )}
        </Button>

        {generatedContent && (
          <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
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
