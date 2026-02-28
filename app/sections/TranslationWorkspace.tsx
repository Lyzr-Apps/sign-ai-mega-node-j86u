'use client'

import React, { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { FaCamera, FaUpload, FaPlay, FaStop, FaCopy, FaShare, FaSave, FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaCloudUploadAlt, FaHandPaper } from 'react-icons/fa'

const AGENT_ID = '69a264c2e98c7d0e5f3dfdf2'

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

interface TranslationWorkspaceProps {
  selectedLanguage: string
  sampleMode: boolean
  onSaveToHistory: (entry: HistoryEntry) => void
  onSetActiveAgent: (id: string | null) => void
}

const SAMPLE_RESULT: TranslationResult = {
  translation: 'Hello world, how are you?',
  sign_language_system: 'ASL',
  confidence: 'high',
  alternative_interpretations: 'Could also mean "Hi everyone, how is everything?"',
  notes: 'ASL uses a topic-comment structure. The tokens "HELLO WORLD HOW YOU" were interpreted as a greeting with a question.',
}

function getConfidenceBadge(confidence: string) {
  const level = (confidence || '').toLowerCase()
  if (level === 'high') return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">High Confidence</Badge>
  if (level === 'medium') return <Badge className="bg-amber-100 text-amber-700 border-amber-200">Medium Confidence</Badge>
  if (level === 'low') return <Badge className="bg-red-100 text-red-700 border-red-200">Low Confidence</Badge>
  return <Badge variant="outline">{confidence || 'Unknown'}</Badge>
}

export default function TranslationWorkspace({
  selectedLanguage,
  sampleMode,
  onSaveToHistory,
  onSetActiveAgent,
}: TranslationWorkspaceProps) {
  const [mode, setMode] = useState<'realtime' | 'upload'>('realtime')
  const [tokens, setTokens] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TranslationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayResult = sampleMode ? SAMPLE_RESULT : result
  const displayTokens = sampleMode ? 'HELLO WORLD HOW YOU' : tokens

  const handleTranslate = useCallback(async () => {
    const inputTokens = sampleMode ? 'HELLO WORLD HOW YOU' : tokens
    if (!inputTokens.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)
    setSaved(false)
    onSetActiveAgent(AGENT_ID)

    try {
      const message = `Translate the following sign language gesture tokens from ${selectedLanguage}: ${inputTokens.trim()}`
      const res = await callAIAgent(message, AGENT_ID)

      if (res.success) {
        const data = res?.response?.result
        const translationResult: TranslationResult = {
          translation: data?.translation || 'No translation available',
          sign_language_system: data?.sign_language_system || selectedLanguage,
          confidence: data?.confidence || 'unknown',
          alternative_interpretations: data?.alternative_interpretations || '',
          notes: data?.notes || '',
        }
        setResult(translationResult)
      } else {
        setError(res?.error || 'Translation failed. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }, [tokens, selectedLanguage, sampleMode, onSetActiveAgent])

  const handleFileDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) {
      setUploadedFileName(file.name)
      setStatusMsg(`File "${file.name}" ready. Enter gesture tokens to translate.`)
    }
  }, [])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedFileName(file.name)
      setStatusMsg(`File "${file.name}" ready. Enter gesture tokens to translate.`)
    }
  }, [])

  const handleCopy = useCallback(async () => {
    const textToCopy = displayResult?.translation || ''
    if (textToCopy) {
      await copyToClipboard(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [displayResult])

  const handleSave = useCallback(() => {
    if (!displayResult) return
    const entry: HistoryEntry = {
      id: `hist_${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceType: mode === 'realtime' ? 'camera' : 'upload',
      language: displayResult.sign_language_system || selectedLanguage,
      tokens: displayTokens,
      result: displayResult,
    }
    onSaveToHistory(entry)
    setSaved(true)
    setStatusMsg('Translation saved to history.')
    setTimeout(() => setStatusMsg(null), 3000)
  }, [displayResult, mode, selectedLanguage, displayTokens, onSaveToHistory])

  const handleShare = useCallback(async () => {
    if (!displayResult) return
    const shareText = `SignLingo Translation (${displayResult.sign_language_system}):\n"${displayResult.translation}"\n\nConfidence: ${displayResult.confidence}`
    await copyToClipboard(shareText)
    setStatusMsg('Translation copied to clipboard for sharing.')
    setTimeout(() => setStatusMsg(null), 3000)
  }, [displayResult])

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl bg-white/60 backdrop-blur-md border border-white/30 p-1 shadow-sm">
          <button
            onClick={() => setMode('realtime')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${mode === 'realtime' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <FaCamera className="w-3.5 h-3.5" />
            Real-Time
          </button>
          <button
            onClick={() => setMode('upload')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${mode === 'upload' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <FaUpload className="w-3.5 h-3.5" />
            Upload
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-4">
          {mode === 'realtime' ? (
            <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <FaCamera className="text-primary" />
                  Camera Viewport
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Camera viewport placeholder */}
                <div className="aspect-video bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-dashed border-emerald-200 flex flex-col items-center justify-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                    <FaHandPaper className="w-7 h-7 text-emerald-600" />
                  </div>
                  <p className="text-sm text-muted-foreground text-center max-w-xs">
                    {cameraActive
                      ? 'Camera active -- Sign language gestures will be detected by the CV pipeline.'
                      : 'Camera viewport (simulated). Click Start to begin.'}
                  </p>
                  {cameraActive && (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-xs text-red-500 font-medium">Recording</span>
                    </div>
                  )}
                </div>
                <Button
                  variant={cameraActive ? 'destructive' : 'default'}
                  onClick={() => setCameraActive(!cameraActive)}
                  className="w-full rounded-xl gap-2"
                >
                  {cameraActive ? (
                    <><FaStop className="w-3.5 h-3.5" /> Stop Camera</>
                  ) : (
                    <><FaPlay className="w-3.5 h-3.5" /> Start Camera</>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <FaCloudUploadAlt className="text-primary" />
                  Upload File
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-video bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-dashed border-emerald-200 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary transition-colors"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                    <FaCloudUploadAlt className="w-7 h-7 text-emerald-600" />
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {uploadedFileName
                      ? `Uploaded: ${uploadedFileName}`
                      : 'Drag and drop MP4, MOV, JPG, or PNG files here, or click to browse'}
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp4,.mov,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </CardContent>
            </Card>
          )}

          {/* Token Input */}
          <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Gesture Tokens</CardTitle>
              <p className="text-xs text-muted-foreground">Enter the gesture tokens detected by the CV pipeline (e.g., HELLO WORLD HOW YOU)</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Enter gesture tokens..."
                value={sampleMode ? displayTokens : tokens}
                onChange={(e) => setTokens(e.target.value)}
                className="min-h-[80px] rounded-xl bg-white/60 border-white/30 resize-none"
                disabled={sampleMode}
              />
              <Button
                onClick={handleTranslate}
                disabled={loading || (!sampleMode && !tokens.trim())}
                className="w-full rounded-xl gap-2"
              >
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Translating...</>
                ) : (
                  'Translate to Text'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Output Panel */}
        <div className="space-y-4">
          {/* Status message */}
          {statusMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              <FaCheckCircle className="w-4 h-4 shrink-0" />
              {statusMsg}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              <FaExclamationTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4 rounded-lg" />
                <Skeleton className="h-4 w-full rounded-lg" />
                <Skeleton className="h-4 w-5/6 rounded-lg" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
                <Skeleton className="h-16 w-full rounded-lg" />
              </CardContent>
            </Card>
          ) : displayResult ? (
            <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">Translation Result</CardTitle>
                  <div className="flex items-center gap-2">
                    {getConfidenceBadge(displayResult.confidence)}
                    <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary text-xs">
                      {displayResult.sign_language_system || selectedLanguage}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Main translation */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/80 to-teal-50/80 border border-emerald-100">
                  <p className="text-lg font-medium text-foreground leading-relaxed">
                    {displayResult.translation}
                  </p>
                </div>

                {/* Alternative interpretations */}
                {displayResult.alternative_interpretations ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alternative Interpretations</p>
                    <p className="text-sm text-foreground/80 p-3 rounded-lg bg-amber-50/60 border border-amber-100">
                      {displayResult.alternative_interpretations}
                    </p>
                  </div>
                ) : null}

                {/* Notes */}
                {displayResult.notes ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <FaInfoCircle className="w-3 h-3" />
                      Notes
                    </p>
                    <p className="text-sm text-foreground/80 p-3 rounded-lg bg-blue-50/60 border border-blue-100">
                      {displayResult.notes}
                    </p>
                  </div>
                ) : null}

                <Separator className="bg-border/50" />

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy} className="rounded-xl gap-2 text-xs">
                    {copied ? <FaCheckCircle className="w-3 h-3 text-emerald-500" /> : <FaCopy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleShare} className="rounded-xl gap-2 text-xs">
                    <FaShare className="w-3 h-3" />
                    Share
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSave}
                    disabled={saved || sampleMode}
                    className="rounded-xl gap-2 text-xs"
                  >
                    {saved ? <FaCheckCircle className="w-3 h-3 text-emerald-500" /> : <FaSave className="w-3 h-3" />}
                    {saved ? 'Saved' : 'Save to History'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="backdrop-blur-md bg-white/75 border-white/20 shadow-lg rounded-xl">
              <CardContent className="p-12 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center">
                  <FaHandPaper className="w-7 h-7 text-muted-foreground/50" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">No Translation Yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter gesture tokens from the CV pipeline and click Translate to see the text output.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
