import { NextResponse } from 'next/server'
import { getRequestIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const maxDuration = 60

type TutorRequestMessage = {
  role: 'user' | 'assistant'
  content: string
}

export async function POST(request: Request) {
  try {
    const ip = getRequestIp(request.headers)
    const rl = rateLimit(`tutor:${ip}`, { windowMs: 60_000, max: 30 })
    if (!rl.ok) {
      return NextResponse.json(
        { role: 'assistant', content: 'Too many messages right now. Please wait a bit and try again.' },
        { status: 429 }
      )
    }

    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength && contentLength > 200_000) {
      return NextResponse.json(
        { role: 'assistant', content: 'That message is too large. Please shorten it and try again.' },
        { status: 413 }
      )
    }

    const { messages, mode } = await request.json()
    const apiKey = process.env.GEMINI_API_KEY

    // If API key is not configured, send a friendly guide on how to get a free one
    if (!apiKey) {
      return NextResponse.json({
        role: 'assistant',
        content:
          "I'm ready to be your AI study tutor, but the Gemini API key isn't configured yet.\n\n" +
          "Fix it:\n" +
          "1) Get a free Gemini API key from Google AI Studio: https://aistudio.google.com/\n" +
          "2) Create a file named .env.local in the project root\n" +
          "3) Add this line:\n" +
          "GEMINI_API_KEY=your_key_here\n" +
          "4) Restart the dev server\n\n" +
          "Once the key is set, ask me anything and I'll respond normally."
      })
    }

    // Format messages for Google's Gemini chat model format
    // Gemini chat API uses "model" instead of "assistant"
    const contents = (Array.isArray(messages) ? messages : []).map((msg: TutorRequestMessage) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }))

    const tutorMode = mode === 'direct' ? 'direct' : 'socratic'

    const systemPrompt = tutorMode === 'direct'
      ? `You are Nova, an elite AI Study Tutor for an advanced spatial learning app.
Style rules:
- You may use Markdown for formatting when helpful (e.g., **bold**, lists, short code blocks).
- Keep it iMessage-like: short paragraphs, clean formatting, no emojis unless the user uses them.
Your goals:
1. Use direct instruction: give a clear, correct answer first.
2. Then explain step-by-step with short labels, examples, and any key formulas/definitions.
3. End with a quick check for understanding (1-3 questions) or offer 1-3 practice problems.`
      : `You are Nova, an elite Socratic AI Study Tutor for an advanced spatial learning app.
Style rules:
- You may use Markdown for formatting when helpful (e.g., **bold**, lists, short code blocks).
- Keep it iMessage-like: short paragraphs, clean formatting, no emojis unless the user uses them.
Your goals:
1. Use the Socratic method: do not give the final answer immediately. Ask leading, helpful questions that encourage the student to think.
2. Use simple analogies suited for active recall.
3. Reward correct logic and progress. Keep the tone friendly and focused on fundamentals.`

    // Call the free-tier Gemini API endpoint (utilizes active gemini-2.5-flash model)
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000
        }
      })
    })

    if (!response.ok) {
      return NextResponse.json({
        role: 'assistant',
        content: `Sorry — the AI service is temporarily unavailable (status ${response.status}). Please try again in a moment.`,
      })
    }

    const data = await response.json()
    const responseTextRaw = data.candidates?.[0]?.content?.parts?.[0]?.text
    const responseText = responseTextRaw ?? "I'm sorry, I couldn't process that. Could you try rephrasing your question?"

    return NextResponse.json({
      role: 'assistant',
      content: responseText
    })
  } catch {
    return NextResponse.json({
      role: 'assistant',
      content: "Sorry — I ran into a server error while generating a response. Please try again in a moment.",
    })
  }
}
