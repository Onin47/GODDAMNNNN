import { NextRequest, NextResponse } from 'next/server'
import { getRequestIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const maxDuration = 60

const MAX_UPLOAD_BYTES = 4_500_000
const MAX_EXTRACTED_TEXT_LENGTH = 10_000

export async function POST(request: NextRequest) {
  try {
    const ip = getRequestIp(request.headers)
    const rl = rateLimit(`parse:${ip}`, { windowMs: 60_000, max: 10 })
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many requests. Please wait and try again.' }, { status: 429 })
    }

    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength && contentLength > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File too large for this deployment. Please upload a file under 4.5 MB.' },
        { status: 413 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File too large for this deployment. Please upload a file under 4.5 MB.' },
        { status: 413 }
      )
    }

    const fileName = file.name.toLowerCase()
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let extractedText = ''

    if (fileName.endsWith('.pdf')) {
      // Dynamic import for pdf-parse
      const pdfParseModule = await import('pdf-parse')
      const pdfParse = (pdfParseModule as unknown as { default?: (b: Buffer) => Promise<{ text: string }> }).default
        ?? (pdfParseModule as unknown as (b: Buffer) => Promise<{ text: string }>)
      const data = await pdfParse(buffer)
      extractedText = data.text
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      // Dynamic import for mammoth
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ buffer })
      extractedText = result.value
    } else if (fileName.endsWith('.pptx')) {
      // Dynamic import for pptx-parser
      const pptxParserModule = await import('pptx-parser')
      const parsePptx = pptxParserModule.default ?? (pptxParserModule as unknown as (b: Buffer) => Promise<Array<{ content?: string }>>)
      const slides = await parsePptx(buffer)
      extractedText = slides
        .map((slide: { content?: string }) => slide.content || '')
        .filter(Boolean)
        .join('\n\n')
    } else if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
      extractedText = buffer.toString('utf-8')
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload PDF, DOCX, PPTX, TXT, or MD files.' },
        { status: 400 }
      )
    }

    // Clean up the text
    extractedText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim()

    if (!extractedText || extractedText.length < 50) {
      return NextResponse.json(
        { error: 'Could not extract enough text from the document. Please try a different file.' },
        { status: 400 }
      )
    }

    // Truncate if too long (keep first ~10000 chars for AI processing)
    if (extractedText.length > MAX_EXTRACTED_TEXT_LENGTH) {
      extractedText = extractedText.substring(0, MAX_EXTRACTED_TEXT_LENGTH) + '...'
    }

    return NextResponse.json({
      text: extractedText,
      fileName: file.name,
      fileSize: file.size,
      charCount: extractedText.length,
    })
  } catch {
    return NextResponse.json(
      { error: 'Failed to parse document. Please try again.' },
      { status: 500 }
    )
  }
}
