import { NextRequest, NextResponse } from 'next/server'
import { generateContent, type Channel, type Tone, type PostSize } from '@/lib/openai/generate'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // Authentication is optional - try to get user if available, but don't require it
    let user = null
    try {
      const supabase = await createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      user = authUser
    } catch (err) {
      // Ignore auth errors - allow unauthenticated requests
      console.log('No authenticated user, proceeding without auth')
    }

    // Parse request body
    let body
    try {
      body = await request.json()
    } catch (err) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )
    }
    
    const { context, channel, tone, size } = body

    // Validate input
    if (!context || typeof context !== 'string' || context.trim().length === 0) {
      return NextResponse.json(
        { error: 'Context is required' },
        { status: 400 }
      )
    }

    if (!channel || !tone || !size) {
      return NextResponse.json(
        { error: 'Channel, tone, and size are required' },
        { status: 400 }
      )
    }

    // Validate channel, tone, and size are valid
    const validChannels: Channel[] = [
      'Blog Article',
      'Twitter Post',
      'Twitter Thread',
      'LinkedIn Post',
      'Instagram Caption',
    ]
    const validTones: Tone[] = [
      'Neutral',
      'Professional',
      'Casual',
      'Sarcastic',
      'Viral / High-Hook',
      'Storytelling',
    ]
    const validSizes: PostSize[] = [
      'Short',
      'Medium',
      'Long',
    ]

    if (!validChannels.includes(channel as Channel)) {
      return NextResponse.json(
        { error: 'Invalid channel' },
        { status: 400 }
      )
    }

    if (!validTones.includes(tone as Tone)) {
      return NextResponse.json(
        { error: 'Invalid tone' },
        { status: 400 }
      )
    }

    if (!validSizes.includes(size as PostSize)) {
      return NextResponse.json(
        { error: 'Invalid size' },
        { status: 400 }
      )
    }

    // Clean and validate context length
    const cleanedContext = context.trim()
    if (cleanedContext.length > 10000) {
      return NextResponse.json(
        { error: 'Context is too long. Please limit to 10,000 characters.' },
        { status: 400 }
      )
    }

    // Generate content using OpenAI
    let generatedContent
    try {
      generatedContent = await generateContent({
        context: cleanedContext,
        channel: channel as Channel,
        tone: tone as Tone,
        size: size as PostSize,
      })
    } catch (error: any) {
      console.error('OpenAI generation error:', error)
      return NextResponse.json(
        { error: error.message || 'Failed to generate content. Please try again.' },
        { status: 500 }
      )
    }

    // Save to Supabase only if user is authenticated
    if (user) {
      try {
        const supabase = await createClient()
        const { error: dbError } = await supabase
          .from('content_history')
          .insert({
            user_id: user.id,
            context: context.trim(),
            channel: channel as Channel,
            tone: tone as Tone,
            generated_content: generatedContent,
          })

        if (dbError) {
          console.error('Error saving to database:', dbError)
          // Still return the generated content even if save fails
        }
      } catch (err) {
        // Ignore database errors for unauthenticated users
        console.log('Skipping database save (user not authenticated)')
      }
    }

    return NextResponse.json({
      content: generatedContent,
    })
  } catch (error: any) {
    console.error('Error generating content:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    )
  }
}

