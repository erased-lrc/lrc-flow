'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  X, 
  GripVertical,
  MoreHorizontal
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { usePlayerStore, Song } from '@/store/music-player'

export function PlaylistManager() {
  const {
    playlist,
    currentSong,
    isPlaying,
    setCurrentSong,
    removeFromPlaylist,
    play,
    pause
  } = usePlayerStore()

  const handleSongSelect = (song: Song) => {
    if (currentSong?.id === song.id) {
      if (isPlaying) {
        pause()
      } else {
        play()
      }
    } else {
      setCurrentSong(song)
    }
  }

  const handleRemoveSong = (e: React.MouseEvent, songId: string) => {
    e.stopPropagation()
    removeFromPlaylist(songId)
  }

  const formatDuration = (duration: number) => {
    const minutes = Math.floor(duration / 60)
    const seconds = Math.floor(duration % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (playlist.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="mb-2">No songs in playlist</p>
          <p className="text-sm">Upload some music to get started</p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="flex-1">
      <div className="space-y-2">
        <AnimatePresence>
          {playlist.map((song, index) => {
            const isCurrentSong = currentSong?.id === song.id
            const isPlayingThisSong = isCurrentSong && isPlaying

            return (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
              >
                <Card 
                  className={`
                    cursor-pointer transition-all duration-200
                    ${isCurrentSong ? 'bg-primary/10 border-primary/30' : 'hover:bg-accent/50'}
                  `}
                  onClick={() => handleSongSelect(song)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      {/* Album Art */}
                      <div className="relative w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
                        {song.albumArt ? (
                          <img
                            src={song.albumArt}
                            alt={`${song.title} album art`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="w-6 h-6 bg-muted-foreground/20 rounded" />
                          </div>
                        )}
                      </div>

                      {/* Song Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">
                          {song.title}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate">
                          {song.artist}
                        </p>
                      </div>

                      {/* Duration */}
                      <div className="text-xs text-muted-foreground px-2">
                        {formatDuration(song.duration)}
                      </div>

                      {/* Play/Pause Indicator */}
                      <div className="flex items-center gap-1">
                        {isCurrentSong && (
                          <div className="flex items-center gap-1">
                            {isPlayingThisSong ? (
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                              >
                                <Pause className="h-4 w-4 text-primary" />
                              </motion.div>
                            ) : (
                              <Play className="h-4 w-4 text-primary" />
                            )}
                          </div>
                        )}
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 hover:opacity-100 transition-opacity"
                          onClick={(e) => handleRemoveSong(e, song.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ScrollArea>
  )
}