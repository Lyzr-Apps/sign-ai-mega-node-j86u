'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Badge } from '@/components/ui/badge'
import { FaHandsHelping } from 'react-icons/fa'

import Header from './sections/Header'
import TranslationWorkspace from './sections/TranslationWorkspace'
import TranslationHistory from './sections/TranslationHistory'
import ChatPanel from './sections/ChatPanel'

// --- Types ---

interface TranslationResult {
  translation: string
  sign_language_system: string
  confidence: string
  alternative_interpretations: string
  notes: string
}

interface HistoryEntry {
  id: string
  timestamp: string
  sourceType: string
  language: string
  tokens: string
  result: TranslationResult
}

// --- ErrorBoundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Constants ---

const AGENT_ID = '69a264c2e98c7d0e5f3dfdf2'
const HISTORY_KEY = 'signlingo_history'

// --- Main Page ---

export default function Page() {
  const [selectedLanguage, setSelectedLanguage] = useState('ASL')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [historyLoaded, setHistoryLoaded] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // Ignore parse errors
    }
    setHistoryLoaded(true)
  }, [])

  // Persist history to localStorage
  useEffect(() => {
    if (historyLoaded) {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
      } catch {
        // Ignore storage errors
      }
    }
  }, [history, historyLoaded])

  const handleSaveToHistory = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev])
  }, [])

  const handleDeleteEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((e) => e?.id !== id))
  }, [])

  const handleClearAll = useCallback(() => {
    setHistory([])
  }, [])

  const handleSetActiveAgent = useCallback((id: string | null) => {
    setActiveAgentId(id)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] text-foreground">
        {/* Header */}
        <Header
          selectedLanguage={selectedLanguage}
          onLanguageChange={setSelectedLanguage}
          historyOpen={historyOpen}
          onToggleHistory={() => setHistoryOpen((v) => !v)}
          sampleMode={sampleMode}
          onToggleSampleMode={setSampleMode}
        />

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TranslationWorkspace
            selectedLanguage={selectedLanguage}
            sampleMode={sampleMode}
            onSaveToHistory={handleSaveToHistory}
            onSetActiveAgent={handleSetActiveAgent}
          />
        </main>

        {/* Agent Status */}
        <div className="fixed bottom-6 left-6 z-40">
          <div className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl shadow-lg px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                <FaHandsHelping className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">Translation Assistant</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${activeAgentId ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-[10px] text-muted-foreground">
                    {activeAgentId ? 'Processing...' : 'Ready'}
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] bg-primary/5 border-primary/20 text-primary shrink-0">
                {selectedLanguage}
              </Badge>
            </div>
          </div>
        </div>

        {/* History Panel */}
        <TranslationHistory
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          history={history}
          onDeleteEntry={handleDeleteEntry}
          onClearAll={handleClearAll}
        />

        {/* Chat Panel */}
        <ChatPanel
          selectedLanguage={selectedLanguage}
          onSetActiveAgent={handleSetActiveAgent}
        />
      </div>
    </ErrorBoundary>
  )
}
