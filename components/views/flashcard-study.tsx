'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Check, X, Lightbulb, Shuffle, Volume2 } from 'lucide-react'
import { GlassCard, GlassButton, GlassBadge, GlassProgress } from '@/components/glass-ui'
import { type StudySet, type Flashcard } from '@/lib/store'
import { cn } from '@/lib/utils'

interface FlashcardStudyViewProps {
  studySet: StudySet
  onBack: () => void
  onUpdateMastery: (cardId: string, correct: boolean) => void
}

function getDueCardIds(cards: Flashcard[]): string[] {
  const now = Date.now()
  return cards.filter((c) => c.dueDate.getTime() <= now).map((c) => c.id)
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function FlashcardStudyView({ studySet, onBack, onUpdateMastery }: FlashcardStudyViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [cardsStudied, setCardsStudied] = useState<Set<string>>(new Set())
  const [correctCount, setCorrectCount] = useState(0)
  const [sessionCardIds, setSessionCardIds] = useState<string[]>(() => getDueCardIds(studySet.cards))

  const sessionCards = sessionCardIds
    .map((id) => studySet.cards.find((c) => c.id === id))
    .filter(Boolean) as Flashcard[]

  if (sessionCards.length === 0) {
    return (
      <div className="min-h-[calc(100vh-8rem)] lg:min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <GlassCard className="p-8 max-w-md w-full text-center" variant="elevated">
          <h2 className="text-2xl font-bold mb-2">No cards due yet</h2>
          <p className="text-muted-foreground mb-6">
            Your spaced repetition schedule doesn&apos;t have any reviews due right now.
          </p>
          <div className="flex gap-3">
            <GlassButton className="flex-1" onClick={onBack}>
              Back
            </GlassButton>
            <GlassButton
              variant="primary"
              className="flex-1"
              onClick={() => setSessionCardIds(studySet.cards.map((c) => c.id))}
            >
              Study All
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    )
  }

  const currentCard = sessionCards[currentIndex]
  const progress = (currentIndex / sessionCards.length) * 100
  const masteryColors = {
    new: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    learning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    mastered: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  }

  const handleNext = () => {
    setIsFlipped(false)
    setShowHint(false)
    setCurrentIndex((prev) => Math.min(prev + 1, sessionCards.length - 1))
  }

  const handlePrev = () => {
    setIsFlipped(false)
    setShowHint(false)
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
  }

  const handleAnswer = (correct: boolean) => {
    onUpdateMastery(currentCard.id, correct)
    setCardsStudied((prev) => new Set([...prev, currentCard.id]))
    if (correct) setCorrectCount((prev) => prev + 1)
    handleNext()
  }

  const handleShuffle = () => {
    setSessionCardIds((prev) => shuffleArray(prev))
    setCurrentIndex(0)
    setIsFlipped(false)
    setShowHint(false)
  }

  const isComplete = currentIndex === sessionCards.length - 1 && cardsStudied.has(currentCard.id)

  if (isComplete) {
    return (
      <div className="min-h-[calc(100vh-8rem)] lg:min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <GlassCard className="p-8 max-w-md w-full text-center" variant="elevated">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Session Complete!</h2>
          <p className="text-muted-foreground mb-6">
            Great work studying {studySet.title}
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <GlassCard className="p-4">
              <p className="text-3xl font-bold text-emerald-400">{correctCount}</p>
              <p className="text-sm text-muted-foreground">Correct</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-3xl font-bold">{cardsStudied.size}</p>
              <p className="text-sm text-muted-foreground">Cards Studied</p>
            </GlassCard>
          </div>

          <div className="flex gap-3">
            <GlassButton className="flex-1" onClick={() => {
              setCurrentIndex(0)
              setCardsStudied(new Set())
              setCorrectCount(0)
              setIsFlipped(false)
            }}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Study Again
            </GlassButton>
            <GlassButton variant="primary" className="flex-1" onClick={onBack}>
              Done
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GlassButton variant="ghost" size="icon" onClick={onBack}>
            <ChevronLeft className="w-5 h-5" />
          </GlassButton>
          <div>
            <h1 className="text-lg sm:text-xl font-bold line-clamp-1">{studySet.title}</h1>
            <p className="text-sm text-muted-foreground">
              Card {currentIndex + 1} of {sessionCards.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 justify-end">
          <GlassButton variant="ghost" size="icon" onClick={handleShuffle}>
            <Shuffle className="w-4 h-4" />
          </GlassButton>
        </div>
      </div>

      {/* Progress */}
      <GlassProgress value={progress} />

      {/* Flashcard */}
      <div className="flex justify-center py-4 sm:py-8 px-2">
        <div
          className="relative w-full max-w-xl aspect-[4/3] sm:aspect-[3/2] cursor-pointer perspective-1000"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div
            className={cn(
              'absolute inset-0 transition-transform duration-500 preserve-3d',
              isFlipped && 'rotate-y-180'
            )}
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)',
            }}
          >
            {/* Front */}
            <GlassCard
              className="absolute inset-0 p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center backface-hidden"
              variant="elevated"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <GlassBadge className={masteryColors[currentCard.mastery]}>
                {currentCard.mastery}
              </GlassBadge>
              <p className="text-lg sm:text-xl md:text-2xl font-medium text-center mt-4 sm:mt-6 text-pretty">
                {currentCard.front}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4">
                Tap to reveal answer
              </p>
            </GlassCard>

            {/* Back */}
            <GlassCard
              className="absolute inset-0 p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center"
              variant="elevated"
              gradient="from-primary/10 to-transparent"
              style={{ 
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <p className="text-lg sm:text-xl md:text-2xl font-medium text-center text-pretty">
                {currentCard.back}
              </p>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4">
        {isFlipped ? (
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto px-4 sm:px-0">
            <GlassButton
              variant="ghost"
              size="lg"
              className="gap-2 text-red-400 hover:bg-red-500/10 w-full sm:w-auto justify-center"
              onClick={() => handleAnswer(false)}
            >
              <X className="w-5 h-5" />
              Still Learning
            </GlassButton>
            <GlassButton
              variant="primary"
              size="lg"
              className="gap-2 w-full sm:w-auto justify-center"
              onClick={() => handleAnswer(true)}
            >
              <Check className="w-5 h-5" />
              Got It!
            </GlassButton>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <GlassButton
              variant="ghost"
              size="icon"
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="w-5 h-5" />
            </GlassButton>
            
            <GlassButton
              variant="ghost"
              className="gap-2"
              onClick={() => setShowHint(!showHint)}
            >
              <Lightbulb className="w-4 h-4" />
              Hint
            </GlassButton>

            <GlassButton
              variant="ghost"
              size="icon"
              onClick={handleNext}
              disabled={currentIndex === studySet.cards.length - 1}
            >
              <ChevronRight className="w-5 h-5" />
            </GlassButton>
          </div>
        )}

        {showHint && !isFlipped && (
          <GlassCard className="p-4 max-w-md text-center" gradient="from-amber-500/10 to-transparent">
            <p className="text-sm text-muted-foreground">
              💡 Think about: {currentCard.back.split(' ').slice(0, 3).join(' ')}...
            </p>
          </GlassCard>
        )}
      </div>

      {/* Card Navigation Dots */}
      <div className="flex justify-center gap-1.5 flex-wrap max-w-md mx-auto">
        {sessionCards.map((card, index) => (
          <button
            key={card.id}
            onClick={() => {
              setCurrentIndex(index)
              setIsFlipped(false)
              setShowHint(false)
            }}
            className={cn(
              'w-2.5 h-2.5 rounded-full transition-all',
              index === currentIndex
                ? 'bg-primary scale-125'
                : cardsStudied.has(card.id)
                ? 'bg-emerald-500/50'
                : 'bg-white/20 hover:bg-white/40'
            )}
          />
        ))}
      </div>
    </div>
  )
}
