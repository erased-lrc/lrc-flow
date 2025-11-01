'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePlayerStore } from '@/store/music-player'
import { getCurrentLyricPosition } from '@/lib/lrc-parser'

interface LyricsDisplayProps {
  isFullscreen?: boolean
}

export function LyricsDisplay({ isFullscreen = false }: LyricsDisplayProps) {
  const {
    lyrics,
    currentTime,
    currentLyricLine,
    currentLyricWord,
    lyricsView,
    accentColor,
    fontSize,
    fontFamily,
    animationSpeed,
    showLyrics,
    setCurrentLyricLine,
    setCurrentLyricWord,
    jumpToLyricLine
  } = usePlayerStore()

  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [activeLineIndex, setActiveLineIndex] = useState(-1)
  const [activeWordIndex, setActiveWordIndex] = useState(-1)

  // Update active lyrics based on current time
  useEffect(() => {
    if (!showLyrics || lyrics.length === 0) return

    const { lineIndex, wordIndex } = getCurrentLyricPosition(lyrics, currentTime)
    setActiveLineIndex(lineIndex)
    setActiveWordIndex(wordIndex)
    setCurrentLyricLine(lineIndex)
    setCurrentLyricWord(wordIndex)

    // Auto-scroll to current line
    if (lineIndex >= 0 && scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollElement) {
        const targetElement = scrollElement.querySelector(`[data-line-index="${lineIndex}"]`)
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          })
        }
      }
    }
  }, [currentTime, lyrics, showLyrics, setCurrentLyricLine, setCurrentLyricWord])

  const getAnimationDuration = () => {
    switch (animationSpeed) {
      case 'slow': return 0.5
      case 'fast': return 0.1
      default: return 0.3
    }
  }

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-sm'
      case 'large': return 'text-xl'
      default: return 'text-base'
    }
  }

  const handleLineClick = (lineIndex: number) => {
    jumpToLyricLine(lineIndex)
  }

  const renderSyncedLyrics = () => {
    if (lyrics.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>No lyrics available</p>
        </div>
      )
    }

    return (
      <ScrollArea ref={scrollAreaRef} className="h-full">
        <div className="space-y-4 p-4">
          {lyrics.map((line, lineIndex) => {
            const isActiveLine = lineIndex === activeLineIndex
            const isPastLine = lineIndex < activeLineIndex
            const isFutureLine = lineIndex > activeLineIndex

            return (
              <div
                key={lineIndex}
                data-line-index={lineIndex}
                className={`cursor-pointer transition-all duration-300 ${
                  isActiveLine ? 'scale-105' : 'scale-100'
                }`}
                onClick={() => handleLineClick(lineIndex)}
              >
                <div
                  className={`
                    ${getFontSizeClass()}
                    font-medium leading-relaxed
                    transition-all duration-300
                    ${isActiveLine ? 'text-foreground' : ''}
                    ${isPastLine ? 'text-muted-foreground/60' : ''}
                    ${isFutureLine ? 'text-muted-foreground/40' : ''}
                  `}
                  style={{
                    fontFamily,
                    textShadow: isActiveLine ? `0 0 20px ${accentColor}40` : 'none'
                  }}
                >
                  {line.words.map((word, wordIndex) => {
                    const isActiveWord = isActiveLine && wordIndex === activeWordIndex
                    const isPastWord = isActiveLine && wordIndex < activeWordIndex
                    const isFutureWord = isActiveLine && wordIndex > activeWordIndex

                    return (
                      <React.Fragment key={wordIndex}>
                        <motion.span
                          initial={{ opacity: 0.3, scale: 0.95 }}
                          animate={{
                            opacity: isActiveWord || isPastWord ? 1 : 0.3,
                            scale: isActiveWord ? 1.1 : 1,
                            color: isActiveWord ? accentColor : 'inherit'
                          }}
                          transition={{
                            duration: getAnimationDuration(),
                            ease: 'easeOut'
                          }}
                          className={`
                            inline-block mr-2
                            ${isActiveWord ? 'font-bold' : 'font-normal'}
                          `}
                          style={{
                            textShadow: isActiveWord ? `0 0 10px ${accentColor}` : 'none'
                          }}
                        >
                          {word.text}
                        </motion.span>
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>
            )}
          )}
        </div>
      </ScrollArea>
    )
  }

  const renderStaticLyrics = () => {
    if (lyrics.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>No lyrics available</p>
        </div>
      )
    }

    return (
      <ScrollArea className="h-full">
        <div className="space-y-4 p-4">
          {lyrics.map((line, lineIndex) => (
            <div
              key={lineIndex}
              className={`
                ${getFontSizeClass()}
                text-foreground
                leading-relaxed
                cursor-pointer
                hover:text-primary/80
                transition-colors duration-200
              `}
              style={{ fontFamily }}
              onClick={() => handleLineClick(lineIndex)}
            >
              {line.text}
            </div>
          ))}
        </div>
      </ScrollArea>
    )
  }

  if (!showLyrics) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Lyrics are hidden</p>
      </div>
    )
  }

  if (isFullscreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-4xl w-full px-8">
          {renderSyncedLyrics()}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      <Tabs value={lyricsView} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="synced">Synced</TabsTrigger>
          <TabsTrigger value="static">Static</TabsTrigger>
        </TabsList>
        
        <TabsContent value="synced" className="flex-1 mt-0">
          {renderSyncedLyrics()}
        </TabsContent>
        
        <TabsContent value="static" className="flex-1 mt-0">
          {renderStaticLyrics()}
        </TabsContent>
      </Tabs>
    </div>
  )
}