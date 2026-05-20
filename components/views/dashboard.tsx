'use client'

import { Clock, Flame, BookOpen, Target, ChevronRight, Sparkles, Zap } from 'lucide-react'
import { GlassCard, GlassBadge, GlassProgress, GlassButton } from '@/components/glass-ui'
import { type StudySet } from '@/lib/store'

interface DashboardViewProps {
  studySets: StudySet[]
  onViewSet: (setId: string) => void
  onStartQuiz: () => void
  onOpenAI: () => void
  onViewLibrary?: () => void
}

export function DashboardView({ studySets, onViewSet, onStartQuiz, onOpenAI }: DashboardViewProps) {
  const totalCards = studySets.reduce((acc, set) => acc + set.cardCount, 0)
  const avgProgress = studySets.length > 0 
    ? Math.round(studySets.reduce((acc, set) => acc + set.progress, 0) / studySets.length)
    : 0
  const dueToday = studySets.reduce(
    (acc, set) => acc + set.cards.filter((c) => c.dueDate.getTime() <= Date.now()).length,
    0
  )

  const recentSets = [...studySets]
    .sort((a, b) => (b.lastStudied?.getTime() || 0) - (a.lastStudied?.getTime() || 0))
    .slice(0, 3)

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <div className="relative overflow-hidden">
        <GlassCard className="p-4 sm:p-6 md:p-8 relative" variant="elevated" gradient="from-primary/20 via-transparent to-transparent">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-primary/10 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-48 sm:w-64 h-48 sm:h-64 bg-chart-2/10 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <GlassBadge variant="info">
                  <Flame className="w-3 h-3 mr-1" />
                  7 day streak
                </GlassBadge>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 text-balance">
                Welcome back, Scholar!
              </h1>
              <p className="text-muted-foreground max-w-md text-pretty text-sm sm:text-base">
                You&apos;re making great progress. Keep the momentum going with your study goals today.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <GlassButton variant="primary" className="gap-2 justify-center" onClick={onOpenAI}>
                <Sparkles className="w-4 h-4" />
                Ask Nova AI
              </GlassButton>
              <GlassButton className="gap-2 justify-center" onClick={onStartQuiz}>
                <Zap className="w-4 h-4" />
                Quick Quiz
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <GlassCard className="p-3 sm:p-5" hover>
          <div className="flex items-start justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
            </div>
            <span className="text-[10px] sm:text-xs text-emerald-400 font-medium">+12 this week</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold">{studySets.length}</p>
          <p className="text-xs sm:text-sm text-muted-foreground">Study Sets</p>
        </GlassCard>

        <GlassCard className="p-3 sm:p-5" hover>
          <div className="flex items-start justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
            </div>
            <span className="text-[10px] sm:text-xs text-blue-400 font-medium">{avgProgress}% mastered</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold">{totalCards}</p>
          <p className="text-xs sm:text-sm text-muted-foreground">Total Cards</p>
        </GlassCard>

        <GlassCard className="p-3 sm:p-5" hover>
          <div className="flex items-start justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            </div>
            <span className="text-[10px] sm:text-xs text-amber-400 font-medium">Keep it up!</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold">4.2h</p>
          <p className="text-xs sm:text-sm text-muted-foreground">Study Time</p>
        </GlassCard>

        <GlassCard className="p-3 sm:p-5" hover>
          <div className="flex items-start justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
            </div>
            <span className="text-[10px] sm:text-xs text-violet-400 font-medium">Best: 14 days</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold">7</p>
          <p className="text-xs sm:text-sm text-muted-foreground">Day Streak</p>
        </GlassCard>
      </div>

      {/* Continue Studying */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Continue Studying</h2>
          <GlassButton variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            View all <ChevronRight className="w-4 h-4" />
          </GlassButton>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentSets.map((set) => (
            <GlassCard 
              key={set.id} 
              className="p-5 cursor-pointer group"
              hover
              gradient={set.color}
              onClick={() => onViewSet(set.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <GlassBadge>{set.subject}</GlassBadge>
                <span className="text-xs text-muted-foreground">
                  {set.lastStudied ? set.lastStudied.toLocaleDateString() : 'New'}
                </span>
              </div>
              
              <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
                {set.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {set.description}
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{set.cardCount} cards</span>
                  <span className="font-medium">{set.progress}%</span>
                </div>
                <GlassProgress value={set.progress} />
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* AI Insights */}
      <GlassCard className="p-6" variant="elevated">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">Nova&apos;s Study Tip</h3>
            <p className="text-muted-foreground text-pretty">
              Based on your learning patterns, you retain information best in the morning. 
              Try reviewing your Biology flashcards before 10 AM for optimal retention. 
              Your spaced repetition schedule suggests {dueToday} card{dueToday === 1 ? '' : 's'} {dueToday === 1 ? 'is' : 'are'} due for review today.
            </p>
            <div className="flex gap-3 mt-4">
              <GlassButton variant="primary" size="sm" onClick={onOpenAI}>
                Chat with Nova
              </GlassButton>
              <GlassButton size="sm" onClick={onStartQuiz}>
                Start Review
              </GlassButton>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
