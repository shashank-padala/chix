'use client'

import { useState, useCallback } from 'react'
import { CreatePanel } from '@/components/CreatePanel'
import { AuthModal } from '@/components/AuthModal'
import type { Channel, Tone } from '@/lib/openai/generate'
import { Sparkles, Zap, Wand2, Rocket } from 'lucide-react'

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
    tone: Tone
  ): Promise<string> => {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ context, channel, tone }),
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
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        onSuccess={handleAuthSuccess}
      />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            <span>AI-Powered Content Creation</span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Transform Your Thoughts
            <br />
            Into Perfect Content
          </h1>
          
          <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Dump your raw ideas. We'll turn them into polished posts for Twitter, LinkedIn, Instagram, and more.
            <span className="block mt-2 text-lg">No sign-up required. Start creating in seconds.</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground mb-12">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <span>Instant generation</span>
            </div>
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              <span>Multiple platforms</span>
            </div>
            <div className="flex items-center gap-2">
              <Rocket className="h-4 w-4 text-primary" />
              <span>Zero friction</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why Choose Chix?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The fastest way to turn your thoughts into shareable content
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg bg-background border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
              <p className="text-muted-foreground">
                Generate polished content in seconds. No waiting, no delays. Just pure speed.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Wand2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multiple Platforms</h3>
              <p className="text-muted-foreground">
                Create content for Twitter, LinkedIn, Instagram, blogs, and more. All in one place.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Zero Friction</h3>
              <p className="text-muted-foreground">
                No sign-up required. No credit card. Just start creating immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Content Creation Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Start Creating Now</h2>
            <p className="text-lg text-muted-foreground">
              Your thoughts, transformed. Your voice, amplified.
            </p>
          </div>

          <div className="bg-background rounded-2xl border border-border shadow-xl p-6 sm:p-8 lg:p-10">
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
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border mt-16">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-muted-foreground">
            Made with ❤️ for content creators who value speed and quality
          </p>
        </div>
      </footer>
    </div>
  )
}
