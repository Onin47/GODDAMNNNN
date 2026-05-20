'use client'

import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { Send, Sparkles, BookOpen, Brain, Lightbulb, Loader2, Copy, Check } from 'lucide-react'
import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { GlassCard, GlassButton, GlassTextarea } from '@/components/glass-ui'
import { type AIMessage, type TutorMode } from '@/lib/store'
import { cn } from '@/lib/utils'


interface AITutorViewProps {
  messages: AIMessage[]
  isTyping: boolean
  onSendMessage: (message: string) => void
  mode: TutorMode
  onModeChange: (mode: TutorMode) => void
}

const suggestions = [
  { icon: BookOpen, text: 'Create flashcards about photosynthesis' },
  { icon: Brain, text: 'Explain quantum physics simply' },
  { icon: Lightbulb, text: 'Quiz me on World War II' },
]

const markdownPlugins = [remarkGfm]

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="text-[13px] sm:text-sm leading-relaxed whitespace-pre-wrap">{children}</p>
  ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="mt-2 pl-5 list-disc space-y-1 text-[13px] sm:text-sm">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-2 pl-5 list-decimal space-y-1 text-[13px] sm:text-sm">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  code: ({ children }) => (
    <code className="px-1 py-0.5 rounded-md bg-black/30 font-mono text-[12px] sm:text-[13px]">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="mt-2 p-3 rounded-xl bg-black/40 overflow-x-auto">{children}</pre>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2 text-white break-words">
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-2 border-l-2 border-white/25 pl-3 text-white/80">{children}</blockquote>
  ),
}

const MessageBubble = memo(function MessageBubble({
  message,
  isCopied,
  onCopy,
}: {
  message: AIMessage
  isCopied: boolean
  onCopy: (content: string, id: string) => void
}) {
  return (
    <div
      className={cn(
        'flex gap-2 sm:gap-3',
        message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {message.role === 'assistant' && (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground" />
        </div>
      )}
      <div
        className={cn(
          'relative max-w-[90%] sm:max-w-[85%] md:max-w-[70%] rounded-[22px] px-3 py-2 sm:px-4 sm:py-3 group shadow-sm',
          message.role === 'user'
            ? 'bg-[#0A84FF] text-white rounded-br-[6px]'
            : 'bg-[#2C2C2E] text-white/95 rounded-bl-[6px]'
        )}
      >
        {message.role === 'assistant' ? (
          <ReactMarkdown remarkPlugins={markdownPlugins} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        ) : (
          <p className="text-[13px] sm:text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        )}
        <span
          className={cn(
            'text-[10px] sm:text-xs opacity-60 mt-1 block',
            message.role === 'user' ? 'text-right' : 'text-left'
          )}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        {message.role === 'assistant' && (
          <button
            onClick={() => onCopy(message.content, message.id)}
            className="absolute -right-2 -top-2 p-1.5 rounded-lg bg-[#1C1C1E] border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block"
          >
            {isCopied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-muted-foreground" />
            )}
          </button>
        )}
      </div>
    </div>
  )
})

export function AITutorView({ messages, isTyping, onSendMessage, mode, onModeChange }: AITutorViewProps) {
  const [input, setInput] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isTyping])

  const handleSend = () => {
    if (!input.trim()) return
    if (isTyping) return
    onSendMessage(input.trim())
    setInput('')
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleCopy = useCallback(async (content: string, id: string) => {
    await navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }, [])

  return (
    <div className="h-[calc(100vh-10rem)] sm:h-[calc(100vh-8rem)] lg:h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <GlassCard className="p-3 sm:p-4 mb-3 sm:mb-4 flex flex-col md:flex-row md:items-center gap-3 sm:gap-4" variant="elevated">
        <div className="relative">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-500 rounded-full border-2 border-background" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg sm:text-xl font-bold">Nova AI</h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">Your personal AI study companion</p>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <GlassButton
            size="sm"
            variant={mode === 'socratic' ? 'primary' : 'default'}
            onClick={() => onModeChange('socratic')}
          >
            Socratic
          </GlassButton>
          <GlassButton
            size="sm"
            variant={mode === 'direct' ? 'primary' : 'default'}
            onClick={() => onModeChange('direct')}
          >
            Direct
          </GlassButton>
          {['Flashcards', 'Quiz', 'Explain'].map((action) => (
            <GlassButton
              key={action}
              size="sm"
              onClick={() => onSendMessage(`Help me with ${action.toLowerCase()}`)}
            >
              {action}
            </GlassButton>
          ))}
        </div>
        <div className="flex md:hidden items-center gap-2 w-full">
          <GlassButton
            size="sm"
            className="flex-1 justify-center"
            variant={mode === 'socratic' ? 'primary' : 'default'}
            onClick={() => onModeChange('socratic')}
          >
            Socratic
          </GlassButton>
          <GlassButton
            size="sm"
            className="flex-1 justify-center"
            variant={mode === 'direct' ? 'primary' : 'default'}
            onClick={() => onModeChange('direct')}
          >
            Direct
          </GlassButton>
        </div>
      </GlassCard>

      {/* Messages */}
      <GlassCard className="flex-1 overflow-hidden flex flex-col" variant="solid">
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 scrollbar-thin" ref={scrollRef}>
          <div className="space-y-3 sm:space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isCopied={copiedId === message.id}
                onCopy={handleCopy}
              />
            ))}

            {isTyping && (
              <div className="flex gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-sm px-3 py-2 sm:px-4 sm:py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-primary" />
                    <span className="text-xs sm:text-sm text-muted-foreground">Nova is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="mt-6 sm:mt-8">
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">Try asking me:</p>
                <div className="grid gap-2">
                  {suggestions.map((suggestion, index) => {
                    const Icon = suggestion.icon
                    return (
                      <button
                        key={index}
                        onClick={() => onSendMessage(suggestion.text)}
                        className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-left group"
                      >
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors shrink-0">
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                        </div>
                        <span className="text-xs sm:text-sm">{suggestion.text}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 border-t border-white/5">
          <div className="flex items-end gap-2 sm:gap-3">
            <div className="flex-1 rounded-[22px] bg-[#2C2C2E] border border-white/10 px-3 sm:px-4 py-2 sm:py-2.5">
              <GlassTextarea
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  if (inputRef.current) {
                    inputRef.current.style.height = 'auto'
                    inputRef.current.style.height = `${Math.min(120, inputRef.current.scrollHeight)}px`
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder="Message Nova…"
                className="min-h-[20px] max-h-[120px] px-0 py-0 bg-transparent border-0 focus:ring-0 focus:border-0 text-sm sm:text-base leading-relaxed"
                rows={1}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={cn(
                'shrink-0 h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center transition-colors',
                !input.trim() || isTyping ? 'bg-white/10 text-white/40' : 'bg-[#0A84FF] text-white'
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-2 text-center">
            Enter to send • Shift+Enter for new line
          </p>
        </div>
      </GlassCard>
    </div>
  )
}
