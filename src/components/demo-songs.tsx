'use client'

import React, { useEffect } from 'react'
import { usePlayerStore } from '@/store/music-player'
import { parseLRC } from '@/lib/lrc-parser'

// Sample LRC content for demo
const sampleLRC = `[ar:Sayuri]
[ti:koukai no uta]
[al:Opera]
[offset:0]

[00:12.34]<word>Sore</word>[00:12.56]<word>demo</word>[00:12.78]<word>kimi</word>[00:13.00]<text>wa</text>[00:13.22]<word>yukundaro</word>
[00:15.50]<word>Tarinai</word>[00:15.72]<word>mono</word>[00:15.94]<word>wa</word>[00:16.16]<word>tarinai</word>[00:16.38]<word>mama</word>[00:16.60]<word>de</word>
[00:20.10]<word>Kokoro</word>[00:20.32]<word>no</word>[00:20.54]<word>soko</word>[00:20.76]<word>ni</word>[00:20.98]<word>shimi</word>[00:21.20]<word>konda</word>
[00:25.80]<word>Nami</word>[00:26.02]<word>no</word>[00:26.24]<word>you</word>[00:26.46]<word>ni</word>[00:26.68]<word>yureru</word>[00:26.90]<word>kimi</word>
[00:30.45]<word>Sore</word>[00:30.67]<word>demo</word>[00:30.89]<word>mata</word>[00:31.11]<word>aruku</word>[00:31.33]<word>yo</word>
[00:35.20]<word>Hikari</word>[00:35.42]<word>no</word>[00:35.64]<word>naka</word>[00:35.86]<word>de</word>[00:36.08]<word>sagashi</word>[00:36.30]<word>tsuzukeru</word>`

export function DemoSongs() {
  const { addToPlaylist, setCurrentSong, setLyrics, playlist } = usePlayerStore()

  useEffect(() => {
    // Add demo songs if playlist is empty
    if (playlist.length === 0) {
      const demoSong = {
        id: 'demo-1',
        title: 'koukai no uta',
        artist: 'Sayuri - Opera',
        album: 'Opera',
        duration: 240, // 4 minutes
        audioUrl: '/sample-song.mp3', // This would need to be added
        lrcContent: sampleLRC
      }

      addToPlaylist(demoSong)
      setCurrentSong(demoSong)
      
      // Parse and set lyrics
      const lyrics = parseLRC(sampleLRC)
      setLyrics(lyrics)
    }
  }, [addToPlaylist, setCurrentSong, setLyrics, playlist.length])

  return null // This component doesn't render anything
}