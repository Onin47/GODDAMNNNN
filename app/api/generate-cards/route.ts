import { NextResponse } from 'next/server'
import { getRequestIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: Request) {
  try {
    const ip = getRequestIp(request.headers)
    const rl = rateLimit(`cards:${ip}`, { windowMs: 60_000, max: 15 })
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many requests. Please wait and try again.' }, { status: 429 })
    }

    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength && contentLength > 400_000) {
      return NextResponse.json({ error: 'Request too large.' }, { status: 413 })
    }

    const { text, topic } = await request.json()
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured.' },
        { status: 401 }
      )
    }

    let prompt = ''
    if (text) {
      prompt = `Analyze the following document text and extract the most important concepts, definitions, and key facts. 
Create exactly 5 to 10 high-quality flashcards based on this text.
Return the result strictly as a JSON array of objects, where each object has a "front" (the question or term) and a "back" (the concise answer or definition).
Do not wrap the JSON in markdown blocks like \`\`\`json. Just return the raw JSON array.

Text to analyze:
${text}`
    } else if (topic) {
      prompt = `Create exactly 5 to 10 high-quality flashcards about the following topic: "${topic}".
Return the result strictly as a JSON array of objects, where each object has a "front" (the question or term) and a "back" (the concise answer or definition).
Do not wrap the JSON in markdown blocks like \`\`\`json. Just return the raw JSON array.`
    } else {
      return NextResponse.json({ error: 'No text or topic provided' }, { status: 400 })
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2000,
          responseMimeType: 'application/json',
        },
      }),
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to generate flashcards from Gemini API' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]'
    
    let flashcards: Array<{ front: string; back: string }> = []
    try {
      flashcards = JSON.parse(responseText)
    } catch {
      return NextResponse.json(
        { error: 'AI returned invalid JSON format' },
        { status: 500 }
      )
    }

    return NextResponse.json({ flashcards })
  } catch {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
