'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '@/components/ui/card'
import { format } from 'date-fns'

interface ContentHistoryItem {
  id: string
  channel: string
  tone: string
  generated_content: string
  context: string
  created_at: string
}

interface HistoryPanelProps {
  onItemClick: (item: ContentHistoryItem) => void
}

export function HistoryPanel({ onItemClick }: HistoryPanelProps) {
  const { user } = useAuth()
  const [history, setHistory] = useState<ContentHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!user) {
      setHistory([])
      setLoading(false)
      return
    }

    const userId = user.id

    async function fetchHistory() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('content_history')
          .select('id, channel, tone, generated_content, context, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50)

        if (error) {
          console.error('Error fetching history:', error)
          setHistory([])
        } else {
          setHistory(data || [])
        }
      } catch (err) {
        console.error('Error fetching history:', err)
        setHistory([])
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [user, supabase])

  if (!user) {
    return (
      <div className="h-full p-6">
        <h2 className="text-lg font-semibold mb-4">Your Past Posts</h2>
        <p className="text-sm text-muted-foreground">
          Sign in to view your content history
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-full p-6">
        <h2 className="text-lg font-semibold mb-4">Your Past Posts</h2>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-2" />
              <div className="h-3 bg-muted rounded w-full mb-1" />
              <div className="h-3 bg-muted rounded w-2/3" />
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col p-6">
      <h2 className="text-lg font-semibold mb-4">Your Past Posts</h2>
      <div className="flex-1 overflow-y-auto space-y-2">
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No content generated yet. Create your first post!
          </p>
        ) : (
          history.map((item) => {
            const preview = item.generated_content.split('\n')[0].slice(0, 100)
            const date = new Date(item.created_at)

            return (
              <Card
                key={item.id}
                className="p-4 cursor-pointer hover:bg-accent transition-colors"
                onClick={() => onItemClick(item)}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-primary">{item.channel}</span>
                  <span className="text-xs text-muted-foreground">
                    {format(date, 'MMM d, yyyy')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {preview}
                  {item.generated_content.length > 100 && '...'}
                </p>
                <div className="mt-2 text-xs text-muted-foreground">
                  Tone: {item.tone}
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}

