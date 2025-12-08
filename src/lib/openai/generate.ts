import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export type Channel = 
  | 'Blog Article'
  | 'Twitter Post'
  | 'Twitter Thread'
  | 'LinkedIn Post'
  | 'Instagram Caption'

export type Tone = 
  | 'Neutral'
  | 'Professional'
  | 'Casual'
  | 'Sarcastic'
  | 'Viral / High-Hook'
  | 'Storytelling'

interface GenerateContentParams {
  context: string
  channel: Channel
  tone: Tone
}

function buildPrompt({ context, channel, tone }: GenerateContentParams): string {
  const channelGuidelines: Record<Channel, string> = {
    'Blog Article': 'Write a full blog article (800-1200 words) with a compelling headline, introduction, body paragraphs, and conclusion.',
    'Twitter Post': 'Write a concise Twitter post (under 280 characters) that is engaging and shareable.',
    'Twitter Thread': 'Write a Twitter thread (3-10 tweets) with numbered tweets that build on each other. Format as: "1/ [tweet]\n2/ [tweet]" etc.',
    'LinkedIn Post': 'Write a professional LinkedIn post (300-600 words) suitable for a professional network. Include a hook and call-to-action.',
    'Instagram Caption': 'Write an engaging Instagram caption (150-300 words) that is visually descriptive and includes relevant hashtags at the end.',
  }

  const toneGuidelines: Record<Tone, string> = {
    'Neutral': 'Use a neutral, balanced tone. Present information clearly without strong emotional language.',
    'Professional': 'Use a professional, polished tone. Maintain formality while being accessible.',
    'Casual': 'Use a casual, conversational tone. Write as if speaking to a friend.',
    'Sarcastic': 'Use a sarcastic, witty tone with subtle humor and irony. Be clever but not mean-spirited.',
    'Viral / High-Hook': 'Use a high-energy, attention-grabbing tone. Start with a strong hook that makes people want to read more.',
    'Storytelling': 'Use a narrative, storytelling approach. Create a compelling story arc with a beginning, middle, and end.',
  }

  return `You are an expert content creator. Based on the following raw thoughts and context, create ${channel.toLowerCase()} content.

Context/Raw Thoughts:
${context}

Requirements:
- Channel: ${channel}
${channelGuidelines[channel]}

- Tone: ${tone}
${toneGuidelines[tone]}

Important:
- Extract the key ideas and themes from the context
- Transform them into engaging content for the specified channel
- Maintain the requested tone throughout
- If the context contains markdown formatting, notes, or lists, extract the meaningful content and transform it appropriately
- Do not include any meta-commentary, explanations, or notes about the generation process
- Output only the final content ready to use`
}

function cleanContext(context: string): string {
  // Remove excessive whitespace but preserve intentional line breaks
  return context
    .trim()
    // Normalize line breaks
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove excessive blank lines (more than 2 consecutive)
    .replace(/\n{3,}/g, '\n\n')
    // Preserve markdown formatting
}

export async function generateContent(params: GenerateContentParams): Promise<string> {
  // Clean the context before building the prompt
  const cleanedContext = cleanContext(params.context)
  const prompt = buildPrompt({ ...params, context: cleanedContext })

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert content creator who transforms raw thoughts into polished, engaging content for various social media platforms.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('OpenAI returned empty response')
    }

    return content.trim()
  } catch (error: any) {
    // Provide more detailed error messages
    if (error.response) {
      const status = error.response.status
      const errorData = error.response.data
      
      if (status === 401) {
        throw new Error('OpenAI API key is invalid or missing')
      } else if (status === 429) {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.')
      } else if (status === 500) {
        throw new Error('OpenAI API server error. Please try again.')
      } else {
        throw new Error(`OpenAI API error: ${errorData?.error?.message || error.message || 'Unknown error'}`)
      }
    } else if (error.message) {
      throw new Error(`Failed to generate content: ${error.message}`)
    } else {
      throw new Error('Failed to generate content. Please check your OpenAI API key and try again.')
    }
  }
}

