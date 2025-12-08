'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ChannelSelector } from '@/components/ChannelSelector'
import { ToneSelector } from '@/components/ToneSelector'
import { PostSizeSelector } from '@/components/PostSizeSelector'
import { ResultArea } from '@/components/ResultArea'
import type { Channel, Tone, PostSize } from '@/lib/openai/generate'
import { Loader2, Sparkles as SparklesIcon, Mic, Square, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CreatePanelProps {
  onGenerate: (context: string, channel: Channel, tone: Tone, size: PostSize) => Promise<string>
  onAuthRequired?: () => void
  initialContext?: string
  initialChannel?: Channel
  initialTone?: Tone
  initialSize?: PostSize
}

export function CreatePanel({
  onGenerate,
  onAuthRequired,
  initialContext = '',
  initialChannel,
  initialTone,
  initialSize,
}: CreatePanelProps) {
  const { user } = useAuth()
  const [context, setContext] = useState(initialContext)
  const [channel, setChannel] = useState<Channel | undefined>(initialChannel)
  const [tone, setTone] = useState<Tone | undefined>(initialTone)
  const [size, setSize] = useState<PostSize | undefined>(initialSize || 'Medium')
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [showPermissionHint, setShowPermissionHint] = useState(false)
  const hasAutoRetriedRef = useRef(false)
  const prevUserRef = useRef(user)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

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
    if (initialSize) {
      setSize(initialSize)
    }
  }, [initialContext, initialChannel, initialTone, initialSize])

  // Auto-retry generation after authentication
  useEffect(() => {
    const wasNotAuthenticated = !prevUserRef.current
    const isNowAuthenticated = !!user
    const hasPendingGeneration = context && channel && tone && size && !generatedContent

    if (wasNotAuthenticated && isNowAuthenticated && hasPendingGeneration && !hasAutoRetriedRef.current && !loading) {
      hasAutoRetriedRef.current = true
      setTimeout(() => {
        handleGenerate()
      }, 300)
    }

    prevUserRef.current = user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, context, channel, tone, size, generatedContent, loading])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording()
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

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
    if (!size) {
      setError('Please select a post size')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const content = await onGenerate(context, channel, tone, size)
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
    if (!context || !channel || !tone || !size) return
    await handleGenerate()
  }

  const startRecording = async () => {
    try {
      setError(null)
      setShowPermissionHint(false)
      
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
      })

      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        if (audioChunksRef.current.length > 0) {
          setIsTranscribing(true)
          try {
            const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType })
            const formData = new FormData()
            formData.append('audio', audioBlob, 'recording.webm')

            const response = await fetch('/api/transcribe', {
              method: 'POST',
              body: formData,
            })

            if (!response.ok) {
              const data = await response.json()
              throw new Error(data.error || 'Failed to transcribe audio')
            }

            const data = await response.json()
            if (data.text) {
              setContext((prev) => {
                const currentText = prev.trim()
                const newText = currentText ? `${currentText} ${data.text}` : data.text
                return newText.trim()
              })
            }
          } catch (err: any) {
            setError(err.message || 'Failed to transcribe audio. Please try again.')
          } finally {
            setIsTranscribing(false)
          }
        }

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop())
          streamRef.current = null
        }
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (err: any) {
      console.error('Error starting recording:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone permission denied. Please allow microphone access in your browser settings.')
        setShowPermissionHint(true)
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No microphone found. Please check your device settings.')
      } else {
        setError('Failed to start recording. Please try again.')
      }
      setIsRecording(false)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      setRecordingTime(0)
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4 sm:space-y-6">
        <div className="space-y-2">
          <Label htmlFor="context" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Your Thoughts
          </Label>
          <div className="relative">
            <Textarea
              id="context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Share your thoughts... messy is okay. What happened today? What are you thinking about? What do you want to share?"
              className="min-h-[180px] sm:min-h-[200px] resize-none text-sm sm:text-base bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus:border-blue-500 dark:focus:border-blue-500 focus:ring-blue-500/20"
              disabled={loading || isRecording || isTranscribing}
            />
            {isRecording && (
              <div className="absolute top-3 right-3 flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2 py-1 rounded-lg border border-red-200 dark:border-red-900/50">
                <div className="relative">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75" />
                </div>
                <span className="text-xs text-red-600 dark:text-red-400 font-medium hidden sm:inline">Recording...</span>
              </div>
            )}
          </div>
          
          {/* Record Button - Below the textarea */}
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleRecording}
              disabled={loading || isTranscribing}
              className={cn(
                "gap-2 w-full min-h-[44px] touch-manipulation transition-all",
                isRecording 
                  ? "bg-red-50 dark:bg-red-950/20 border-red-500 text-red-600 dark:text-red-400 animate-pulse" 
                  : "hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:border-blue-500"
              )}
            >
              {isRecording ? (
                <>
                  <div className="relative">
                    <Square className="h-4 w-4" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                    </div>
                  </div>
                  <span>Stop Recording ({formatTime(recordingTime)})</span>
                </>
              ) : isTranscribing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Transcribing...</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span>Record Voice</span>
                </>
              )}
            </Button>
            
            {/* Permission Hint */}
            {showPermissionHint && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 text-xs text-amber-800 dark:text-amber-300">
                  <p className="font-medium mb-1">Allow microphone access</p>
                  <p className="text-amber-700 dark:text-amber-400">
                    Tap the microphone icon in your browser's address bar, or go to Settings → Privacy → Microphone and enable access for this site.
                  </p>
                </div>
              </div>
            )}
            
            {!isRecording && !isTranscribing && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                💡 Tap "Record Voice" to speak your thoughts. Make sure to allow microphone access when prompted.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="channel" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Channel
          </Label>
          <ChannelSelector
            value={channel}
            onValueChange={setChannel}
            disabled={loading || isRecording || isTranscribing}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tone" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Tone / Vibe
          </Label>
          <ToneSelector
            value={tone}
            onValueChange={setTone}
            disabled={loading || isRecording || isTranscribing}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="size" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
            Post Size
          </Label>
          <PostSizeSelector
            value={size}
            onValueChange={setSize}
            disabled={loading || isRecording || isTranscribing}
          />
        </div>

        {error && !showPermissionHint && (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-3 sm:p-4 rounded-xl border border-red-200 dark:border-red-900/50">
            {error}
          </div>
        )}

        <Button
          onClick={handleGenerate}
          disabled={loading || !context.trim() || !channel || !tone || !size || isRecording || isTranscribing}
          className="w-full h-12 sm:h-14 text-sm sm:text-base font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 touch-manipulation"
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
          <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-slate-200 dark:border-slate-800">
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
  )
}
