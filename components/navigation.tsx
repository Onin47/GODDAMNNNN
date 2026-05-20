'use client'

import { useState } from 'react'
import { 
  Brain, 
  BookOpen, 
  MessageSquare, 
  Trophy, 
  Plus,
  Home,
  Sparkles,
  Settings,
  TrendingUp,
  Menu,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlassCard, GlassButton } from '@/components/glass-ui'

type View = 'dashboard' | 'library' | 'ai-tutor' | 'quiz' | 'create'

interface NavigationProps {
  currentView: View
  onViewChange: (view: View) => void
  onExitToLanding?: () => void
}

const navItems = [
  { id: 'dashboard' as const, label: 'Home', icon: Home },
  { id: 'library' as const, label: 'Library', icon: BookOpen },
  { id: 'ai-tutor' as const, label: 'Nova AI', icon: Sparkles },
  { id: 'quiz' as const, label: 'Practice', icon: Trophy },
]

export function Navigation({ currentView, onViewChange, onExitToLanding }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-72 flex-col z-40">
        <GlassCard className="m-4 flex-1 flex flex-col p-4" variant="elevated">
          {/* Logo */}
          <button 
            onClick={onExitToLanding}
            className="w-full flex items-center gap-3 px-2 py-4 mb-6 hover:bg-white/5 rounded-2xl transition-all duration-250 cursor-pointer group text-left"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="absolute -inset-1 bg-primary/30 rounded-xl blur-lg -z-10" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">NovaMind</h1>
              <p className="text-xs text-muted-foreground group-hover:text-white/60 transition-colors">← Back to Home</p>
            </div>
          </button>

          {/* Main Navigation */}
          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl ios-spring ios-haptic-scale',
                    isActive 
                      ? 'bg-primary/20 text-primary border border-primary/30' 
                      : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                  )}
                >
                  <Icon className={cn('w-5 h-5', isActive && 'text-primary')} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Create Button */}
          <GlassButton 
            variant="primary" 
            className="mt-4 w-full gap-2 ios-spring ios-haptic-scale"
            onClick={() => onViewChange('create')}
          >
            <Plus className="w-4 h-4" />
            Create Study Set
          </GlassButton>

          {/* Stats Card */}
          <GlassCard className="mt-4 p-4" gradient="from-primary/10 to-transparent">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-medium">Weekly Progress</span>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold">847</p>
                <p className="text-xs text-muted-foreground">cards reviewed</p>
              </div>
              <span className="text-emerald-400 text-sm font-medium">+23%</span>
            </div>
          </GlassCard>

          {/* Settings */}
          <button className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-muted-foreground hover:bg-white/5 hover:text-foreground ios-spring ios-haptic-scale">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
        </GlassCard>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <GlassCard className="mx-4 mt-4 px-4 py-3 flex items-center justify-between" variant="elevated">
          <button 
            onClick={onExitToLanding}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-bold text-white">NovaMind</h1>
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </GlassCard>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 pt-20">
          <div 
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <GlassCard className="relative mx-4 p-4" variant="elevated">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = currentView === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onViewChange(item.id)
                      setMobileMenuOpen(false)
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                      isActive 
                        ? 'bg-primary/20 text-primary border border-primary/30' 
                        : 'text-muted-foreground hover:bg-white/5'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                )
              })}
              <GlassButton 
                variant="primary" 
                className="mt-4 w-full gap-2"
                onClick={() => {
                  onViewChange('create')
                  setMobileMenuOpen(false)
                }}
              >
                <Plus className="w-4 h-4" />
                Create Study Set
              </GlassButton>
            </nav>
          </GlassCard>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
        <GlassCard className="mx-4 mb-4 p-2" variant="elevated">
          <div className="flex items-center justify-around">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all',
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              )
            })}
          </div>
        </GlassCard>
      </nav>
    </>
  )
}
