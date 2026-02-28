'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { FaHandsHelping, FaHistory } from 'react-icons/fa'

interface HeaderProps {
  selectedLanguage: string
  onLanguageChange: (lang: string) => void
  historyOpen: boolean
  onToggleHistory: () => void
  sampleMode: boolean
  onToggleSampleMode: (val: boolean) => void
}

const LANGUAGES = [
  { value: 'ASL', label: 'ASL - American Sign Language' },
  { value: 'ISL', label: 'ISL - Indian Sign Language' },
  { value: 'BSL', label: 'BSL - British Sign Language' },
  { value: 'International Sign', label: 'International Sign' },
]

export default function Header({
  selectedLanguage,
  onLanguageChange,
  historyOpen,
  onToggleHistory,
  sampleMode,
  onToggleSampleMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/75 border-b border-white/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
              <FaHandsHelping className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">SignLingo</h1>
              <p className="text-xs text-muted-foreground -mt-0.5">Sign Language Translator</p>
            </div>
          </div>

          {/* Center: Language Selector */}
          <div className="hidden sm:flex items-center gap-3">
            <Select value={selectedLanguage} onValueChange={onLanguageChange}>
              <SelectTrigger className="w-[240px] backdrop-blur-md bg-white/60 border-white/30 rounded-xl">
                <SelectValue placeholder="Select sign language" />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="outline" className="text-xs bg-primary/5 border-primary/20 text-primary">
              {selectedLanguage}
            </Badge>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden md:inline">Sample Data</span>
              <Switch checked={sampleMode} onCheckedChange={onToggleSampleMode} />
            </div>
            <Button
              variant={historyOpen ? 'default' : 'outline'}
              size="sm"
              onClick={onToggleHistory}
              className="rounded-xl gap-2"
            >
              <FaHistory className="w-3.5 h-3.5" />
              <span className="hidden md:inline">History</span>
            </Button>
          </div>
        </div>

        {/* Mobile language selector */}
        <div className="sm:hidden pb-3">
          <Select value={selectedLanguage} onValueChange={onLanguageChange}>
            <SelectTrigger className="w-full backdrop-blur-md bg-white/60 border-white/30 rounded-xl">
              <SelectValue placeholder="Select sign language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  )
}
