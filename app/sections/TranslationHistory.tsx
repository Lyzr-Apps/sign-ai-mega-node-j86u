'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FaSearch, FaTrash, FaTimes, FaCamera, FaUpload, FaChevronDown, FaChevronUp, FaHistory } from 'react-icons/fa'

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

interface TranslationHistoryProps {
  isOpen: boolean
  onClose: () => void
  history: HistoryEntry[]
  onDeleteEntry: (id: string) => void
  onClearAll: () => void
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  } catch {
    return iso
  }
}

function getConfidenceColor(confidence: string): string {
  const level = (confidence || '').toLowerCase()
  if (level === 'high') return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  if (level === 'medium') return 'bg-amber-100 text-amber-700 border-amber-200'
  if (level === 'low') return 'bg-red-100 text-red-700 border-red-200'
  return 'bg-gray-100 text-gray-600'
}

export default function TranslationHistory({
  isOpen,
  onClose,
  history,
  onDeleteEntry,
  onClearAll,
}: TranslationHistoryProps) {
  const [search, setSearch] = useState('')
  const [filterLang, setFilterLang] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (!isOpen) return null

  const filteredHistory = (Array.isArray(history) ? history : []).filter((entry) => {
    const matchesSearch = !search ||
      (entry?.result?.translation || '').toLowerCase().includes(search.toLowerCase()) ||
      (entry?.tokens || '').toLowerCase().includes(search.toLowerCase())
    const matchesLang = filterLang === 'all' || entry?.language === filterLang
    return matchesSearch && matchesLang
  })

  const uniqueLanguages = Array.from(new Set((Array.isArray(history) ? history : []).map((e) => e?.language).filter(Boolean)))

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative ml-auto w-full max-w-md h-full bg-white/90 backdrop-blur-xl border-l border-white/30 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FaHistory className="w-4 h-4 text-primary" />
              <h2 className="text-lg font-semibold">Translation History</h2>
              <Badge variant="outline" className="text-xs">{filteredHistory.length}</Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="rounded-xl">
              <FaTimes className="w-4 h-4" />
            </Button>
          </div>

          {/* Search & Filter */}
          <div className="space-y-2">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search translations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 rounded-xl bg-white/60 border-white/30"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={filterLang} onValueChange={setFilterLang}>
                <SelectTrigger className="flex-1 rounded-xl bg-white/60 border-white/30 h-9 text-xs">
                  <SelectValue placeholder="All languages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {uniqueLanguages.map((lang) => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(Array.isArray(history) ? history : []).length > 0 && (
                <Button variant="outline" size="sm" onClick={onClearAll} className="rounded-xl text-xs text-destructive hover:text-destructive gap-1.5">
                  <FaTrash className="w-3 h-3" />
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* History List */}
        <ScrollArea className="flex-1 p-4">
          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                <FaHistory className="w-5 h-5 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No history yet</p>
              <p className="text-xs text-muted-foreground mt-1">Translations you save will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((entry) => {
                const isExpanded = expandedId === entry?.id
                return (
                  <Card key={entry?.id} className="backdrop-blur-md bg-white/60 border-white/20 rounded-xl overflow-hidden">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            {entry?.sourceType === 'camera' ? (
                              <FaCamera className="w-3 h-3 text-muted-foreground shrink-0" />
                            ) : (
                              <FaUpload className="w-3 h-3 text-muted-foreground shrink-0" />
                            )}
                            <span className="text-xs text-muted-foreground">{formatDate(entry?.timestamp || '')}</span>
                          </div>
                          <p className="text-sm font-medium text-foreground line-clamp-2">
                            {entry?.result?.translation || 'No translation'}
                          </p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-primary/5 border-primary/20 text-primary">
                              {entry?.language || 'Unknown'}
                            </Badge>
                            <Badge className={`text-[10px] px-1.5 py-0 ${getConfidenceColor(entry?.result?.confidence || '')}`}>
                              {entry?.result?.confidence || 'Unknown'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setExpandedId(isExpanded ? null : entry?.id)}
                            className="h-7 w-7 p-0 rounded-lg"
                          >
                            {isExpanded ? <FaChevronUp className="w-3 h-3" /> : <FaChevronDown className="w-3 h-3" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteEntry(entry?.id)}
                            className="h-7 w-7 p-0 rounded-lg text-destructive hover:text-destructive"
                          >
                            <FaTrash className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
                          <div>
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Tokens</p>
                            <p className="text-xs text-foreground/80 font-mono bg-muted/30 p-2 rounded-lg">{entry?.tokens || 'N/A'}</p>
                          </div>
                          {entry?.result?.alternative_interpretations ? (
                            <div>
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Alternatives</p>
                              <p className="text-xs text-foreground/80">{entry.result.alternative_interpretations}</p>
                            </div>
                          ) : null}
                          {entry?.result?.notes ? (
                            <div>
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Notes</p>
                              <p className="text-xs text-foreground/80">{entry.result.notes}</p>
                            </div>
                          ) : null}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}
