'use client'

import { useState, useCallback } from 'react'
import { CreatePanel } from '@/components/CreatePanel'
import { AuthModal } from '@/components/AuthModal'
import type { Channel, Tone, PostSize } from '@/lib/openai/generate'
import { Sparkles } from 'lucide-react'

interface PendingGeneration {
  context: string
  channel: Channel
  tone: Tone
}

export default function Home() {
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null)

  const handleGenerate = useCallback(async (
    context: string,
    channel: Channel,
    tone: Tone,
    size: PostSize
  ): Promise<string> => {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ context, channel, tone, size }),
    })

    if (!response.ok) {
      let errorMessage = 'Failed to generate content'
      try {
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json()
          errorMessage = data.error || errorMessage
        } else {
          const text = await response.text()
          errorMessage = text || errorMessage
        }
      } catch (err) {
        errorMessage = response.statusText || errorMessage
      }
      throw new Error(errorMessage)
    }

    let data
    try {
      data = await response.json()
    } catch (err) {
      throw new Error('Invalid response from server')
    }
    
    if (!data || !data.content) {
      throw new Error('Invalid response format')
    }
    
    return data.content
  }, [])

  const handleAuthRequired = useCallback(() => {
    setAuthModalOpen(true)
  }, [])

  const handleAuthSuccess = useCallback(() => {
    setAuthModalOpen(false)
    if (pendingGeneration) {
      setTimeout(() => {
        setPendingGeneration(null)
      }, 500)
    }
  }, [pendingGeneration])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-purple-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        onSuccess={handleAuthSuccess}
      />
      
      {/* Hero Section with Integrated Form */}
      <section className="relative overflow-hidden pt-6 sm:pt-12 pb-12 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-12">
            <div className="inline-flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                chix
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight mb-3 sm:mb-4 px-2">
              <span className="bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent">
                Turn your thoughts
              </span>
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                into viral content
              </span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto px-2">
              Dump your raw ideas. We'll turn them into polished posts for Twitter, LinkedIn, Instagram, and more.
            </p>
          </div>

          {/* Content Creation Form */}
          <div className="bg-gradient-to-br from-slate-100 via-blue-50/50 to-purple-50/50 dark:from-slate-800 dark:via-slate-900/50 dark:to-slate-800 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-slate-300/50 dark:border-slate-700/50 shadow-2xl shadow-blue-500/10 p-4 sm:p-6 lg:p-8 xl:p-10">
            <CreatePanel
              onGenerate={handleGenerate}
              onAuthRequired={handleAuthRequired}
              initialContext={pendingGeneration?.context}
              initialChannel={pendingGeneration?.channel}
              initialTone={pendingGeneration?.tone}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Made with ❤️ for content creators who value speed and quality
          </p>
        </div>
      </footer>
    </div>
  )
}
