'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Shuffle,
  Volume2,
  Maximize2,
  Minimize2,
  Upload,
  Settings,
  Music,
  ListMusic
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent } from '@/components/ui/card'
import { usePlayerStore, Song } from '@/store/music-player'
import { LyricsDisplay } from './lyrics-display'
import { PlaylistManager } from './playlist-manager'
import { FileUpload } from './file-upload'
import { PlayerSettings } from './player-settings'
import { DemoSongs } from './demo-songs'

export function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    volume,
    isRepeat,
    isShuffle,
    showLyrics,
    isFullscreenLyrics,
    play,
    pause,
    togglePlay,
    setCurrentTime,
    setVolume,
    toggleRepeat,
    toggleShuffle,
    nextSong,
    previousSong,
    toggleFullscreenLyrics
  } = usePlayerStore()

  const [showPlaylist, setShowPlaylist] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [duration, setDuration] = useState(0)
  
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration || 0)
    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0
        audio.play()
      } else {
        nextSong()
      }
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [currentSong, isRepeat, nextSong, setCurrentTime])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentSong) return

    if (isPlaying) {
      audio.play().catch(console.error)
    } else {
      audio.pause()
    }
  }, [isPlaying, currentSong])

  const handleProgressChange = (value: number[]) => {
    const time = value[0]
    setCurrentTime(time)
    if (audioRef.current) {
      audioRef.current.currentTime = time
    }
  }

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] / 100
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (isFullscreenLyrics) {
    return (
      <div className="min-h-screen bg-background">
        <audio ref={audioRef} src={currentSong?.audioUrl} />
        <div className="fixed top-4 right-4 z-50">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleFullscreenLyrics}
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
        </div>
        <LyricsDisplay isFullscreen />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-2 sm:p-4">
      <DemoSongs />
      <audio ref={audioRef} src={currentSong?.audioUrl} />
      
      <div className="max-w-6xl mx-auto">
        {/* Mobile Layout - Single Column */}
        <div className="lg:hidden space-y-4">
          {/* Main Player */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              {/* Album Art - Smaller on mobile */}
              <div className="relative aspect-square mb-4 rounded-lg overflow-hidden bg-muted">
                {currentSong?.albumArt ? (
                  <img
                    src={currentSong.albumArt}
                    alt={`${currentSong.title} album art`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="h-16 w-16 text-muted-foreground" />
                  </div>
                )}
                
                {/* Overlay Info */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <h2 className="text-white font-bold text-sm truncate">
                    {currentSong?.title || 'No song selected'}
                  </h2>
                  <p className="text-white/80 text-xs truncate">
                    {currentSong?.artist || 'Unknown artist'}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <Slider
                  value={[currentTime]}
                  max={duration || 100}
                  step={1}
                  onValueChange={handleProgressChange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-1 mb-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleShuffle}
                  className={isShuffle ? 'text-primary' : 'text-muted-foreground'}
                >
                  <Shuffle className="h-3 w-3" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={previousSong}
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                
                <Button
                  size="icon"
                  onClick={togglePlay}
                  disabled={!currentSong}
                  className="h-10 w-10"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5 ml-1" />
                  )}
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextSong}
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleRepeat}
                  className={isRepeat ? 'text-primary' : 'text-muted-foreground'}
                >
                  <Repeat className="h-3 w-3" />
                </Button>
              </div>

              {/* Volume Control */}
              <div className="flex items-center gap-2">
                <Volume2 className="h-3 w-3 text-muted-foreground" />
                <Slider
                  value={[volume * 100]}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="flex-1"
                />
              </div>

              {/* Mobile Control Buttons */}
              <div className="flex justify-center gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPlaylist(!showPlaylist)}
                >
                  <ListMusic className="h-3 w-3 mr-1" />
                  Playlist
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUpload(!showUpload)}
                >
                  <Upload className="h-3 w-3 mr-1" />
                  Upload
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleFullscreenLyrics}
                >
                  <Maximize2 className="h-3 w-3 mr-1" />
                  Fullscreen
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lyrics Display - Mobile */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4 h-96 flex flex-col">
              <LyricsDisplay />
            </CardContent>
          </Card>
        </div>

        {/* Desktop Layout - Two Columns */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-6">
          {/* Main Player */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-6">
              {/* Album Art */}
              <div className="relative aspect-square mb-6 rounded-lg overflow-hidden bg-muted">
                {currentSong?.albumArt ? (
                  <img
                    src={currentSong.albumArt}
                    alt={`${currentSong.title} album art`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="h-24 w-24 text-muted-foreground" />
                  </div>
                )}
                
                {/* Overlay Info */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <h2 className="text-white font-bold text-lg truncate">
                    {currentSong?.title || 'No song selected'}
                  </h2>
                  <p className="text-white/80 text-sm truncate">
                    {currentSong?.artist || 'Unknown artist'}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <Slider
                  value={[currentTime]}
                  max={duration || 100}
                  step={1}
                  onValueChange={handleProgressChange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleShuffle}
                  className={isShuffle ? 'text-primary' : 'text-muted-foreground'}
                >
                  <Shuffle className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={previousSong}
                >
                  <SkipBack className="h-5 w-5" />
                </Button>
                
                <Button
                  size="icon"
                  onClick={togglePlay}
                  disabled={!currentSong}
                  className="h-12 w-12"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6 ml-1" />
                  )}
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextSong}
                >
                  <SkipForward className="h-5 w-5" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleRepeat}
                  className={isRepeat ? 'text-primary' : 'text-muted-foreground'}
                >
                  <Repeat className="h-4 w-4" />
                </Button>
              </div>

              {/* Volume Control */}
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-muted-foreground" />
                <Slider
                  value={[volume * 100]}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="flex-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Lyrics Display */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-6 h-[600px] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Lyrics</h3>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPlaylist(!showPlaylist)}
                  >
                    <ListMusic className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowUpload(!showUpload)}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSettings(!showSettings)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleFullscreenLyrics}
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <LyricsDisplay />
            </CardContent>
          </Card>
        </div>

        {/* Side Panels */}
        <AnimatePresence>
          {showPlaylist && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className={`
                fixed top-0 h-full bg-card/95 backdrop-blur-sm border-border/50 z-40
                lg:right-0 lg:left-auto lg:w-80
                left-0 right-0 w-full
              `}
            >
              <div className="p-4 h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Playlist</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPlaylist(false)}
                  >
                    ×
                  </Button>
                </div>
                <PlaylistManager />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ opacity: 0, x: -300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -300 }}
              className={`
                fixed top-0 h-full bg-card/95 backdrop-blur-sm border-border/50 z-40
                lg:left-0 lg:right-auto lg:w-80
                left-0 right-0 w-full
              `}
            >
              <div className="p-4 h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Upload Files</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowUpload(false)}
                  >
                    ×
                  </Button>
                </div>
                <FileUpload />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, y: 300 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border/50 z-40"
            >
              <div className="p-4 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Settings</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSettings(false)}
                  >
                    ×
                  </Button>
                </div>
                <PlayerSettings />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}