import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Song {
  id: string
  title: string
  artist: string
  album?: string
  duration: number
  audioUrl: string
  albumArt?: string
  lrcUrl?: string
  lrcContent?: string
}

export interface LRCWord {
  text: string
  startTime: number
  endTime: number
}

export interface LRCLine {
  text: string
  startTime: number
  words: LRCWord[]
  originalLine?: string
}

export interface PlayerState {
  currentSong: Song | null
  playlist: Song[]
  isPlaying: boolean
  currentTime: number
  volume: number
  isRepeat: boolean
  isShuffle: boolean
  currentLyricLine: number
  currentLyricWord: number
  lyrics: LRCLine[]
  showLyrics: boolean
  lyricsView: 'synced' | 'static'
  isFullscreenLyrics: boolean
  theme: 'dark' | 'light' | 'amoled'
  accentColor: string
  fontSize: 'small' | 'medium' | 'large'
  fontFamily: string
  animationSpeed: 'slow' | 'normal' | 'fast'
  backgroundEffects: boolean
}

export interface PlayerActions {
  setCurrentSong: (song: Song | null) => void
  setPlaylist: (playlist: Song[]) => void
  addToPlaylist: (song: Song) => void
  removeFromPlaylist: (songId: string) => void
  play: () => void
  pause: () => void
  togglePlay: () => void
  setCurrentTime: (time: number) => void
  setVolume: (volume: number) => void
  toggleRepeat: () => void
  toggleShuffle: () => void
  nextSong: () => void
  previousSong: () => void
  setLyrics: (lyrics: LRCLine[]) => void
  setCurrentLyricLine: (line: number) => void
  setCurrentLyricWord: (word: number) => void
  setShowLyrics: (show: boolean) => void
  setLyricsView: (view: 'synced' | 'static') => void
  toggleFullscreenLyrics: () => void
  setTheme: (theme: 'dark' | 'light' | 'amoled') => void
  setAccentColor: (color: string) => void
  setFontSize: (size: 'small' | 'medium' | 'large') => void
  setFontFamily: (font: string) => void
  setAnimationSpeed: (speed: 'slow' | 'normal' | 'fast') => void
  toggleBackgroundEffects: () => void
  jumpToLyricLine: (lineIndex: number) => void
}

export const usePlayerStore = create<PlayerState & PlayerActions>()(
  persist(
    (set, get) => ({
      // Initial state
      currentSong: null,
      playlist: [],
      isPlaying: false,
      currentTime: 0,
      volume: 1,
      isRepeat: false,
      isShuffle: false,
      currentLyricLine: -1,
      currentLyricWord: -1,
      lyrics: [],
      showLyrics: true,
      lyricsView: 'synced',
      isFullscreenLyrics: false,
      theme: 'dark',
      accentColor: '#ef4444',
      fontSize: 'medium',
      fontFamily: 'Inter',
      animationSpeed: 'normal',
      backgroundEffects: true,

      // Actions
      setCurrentSong: (song) => set({ currentSong: song }),
      
      setPlaylist: (playlist) => set({ playlist }),
      
      addToPlaylist: (song) => set((state) => ({
        playlist: [...state.playlist, song]
      })),
      
      removeFromPlaylist: (songId) => set((state) => ({
        playlist: state.playlist.filter(song => song.id !== songId)
      })),
      
      play: () => set({ isPlaying: true }),
      
      pause: () => set({ isPlaying: false }),
      
      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      
      setCurrentTime: (time) => set({ currentTime: time }),
      
      setVolume: (volume) => set({ volume }),
      
      toggleRepeat: () => set((state) => ({ isRepeat: !state.isRepeat })),
      
      toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),
      
      nextSong: () => {
        const { playlist, currentSong, isShuffle } = get()
        if (!playlist.length) return
        
        let nextIndex = 0
        if (currentSong) {
          const currentIndex = playlist.findIndex(song => song.id === currentSong.id)
          if (isShuffle) {
            nextIndex = Math.floor(Math.random() * playlist.length)
          } else {
            nextIndex = (currentIndex + 1) % playlist.length
          }
        }
        
        set({ 
          currentSong: playlist[nextIndex],
          currentTime: 0,
          currentLyricLine: -1,
          currentLyricWord: -1
        })
      },
      
      previousSong: () => {
        const { playlist, currentSong, isShuffle } = get()
        if (!playlist.length) return
        
        let prevIndex = playlist.length - 1
        if (currentSong) {
          const currentIndex = playlist.findIndex(song => song.id === currentSong.id)
          if (isShuffle) {
            prevIndex = Math.floor(Math.random() * playlist.length)
          } else {
            prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1
          }
        }
        
        set({ 
          currentSong: playlist[prevIndex],
          currentTime: 0,
          currentLyricLine: -1,
          currentLyricWord: -1
        })
      },
      
      setLyrics: (lyrics) => set({ lyrics }),
      
      setCurrentLyricLine: (line) => set({ currentLyricLine: line }),
      
      setCurrentLyricWord: (word) => set({ currentLyricWord: word }),
      
      setShowLyrics: (show) => set({ showLyrics: show }),
      
      setLyricsView: (view) => set({ lyricsView: view }),
      
      toggleFullscreenLyrics: () => set((state) => ({ 
        isFullscreenLyrics: !state.isFullscreenLyrics 
      })),
      
      setTheme: (theme) => set({ theme }),
      
      setAccentColor: (color) => set({ accentColor: color }),
      
      setFontSize: (size) => set({ fontSize: size }),
      
      setFontFamily: (font) => set({ fontFamily: font }),
      
      setAnimationSpeed: (speed) => set({ animationSpeed: speed }),
      
      toggleBackgroundEffects: () => set((state) => ({ 
        backgroundEffects: !state.backgroundEffects 
      })),
      
      jumpToLyricLine: (lineIndex) => {
        const { lyrics } = get()
        if (lyrics[lineIndex]) {
          set({ 
            currentTime: lyrics[lineIndex].startTime,
            currentLyricLine: lineIndex,
            currentLyricWord: -1
          })
        }
      }
    }),
    {
      name: 'music-player-storage',
      partialize: (state) => ({
        playlist: state.playlist,
        volume: state.volume,
        isRepeat: state.isRepeat,
        isShuffle: state.isShuffle,
        theme: state.theme,
        accentColor: state.accentColor,
        fontSize: state.fontSize,
        fontFamily: state.fontFamily,
        animationSpeed: state.animationSpeed,
        backgroundEffects: state.backgroundEffects
      })
    }
  )
)