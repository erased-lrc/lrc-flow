import { LRCLine, LRCWord } from '@/store/music-player'

// A2 Enhanced LRC format supports word-level timing
// Format: [mm:ss.xx]word[mm:ss.xx]word[mm:ss.xx]word
// Or: [mm:ss.xx]<word>word</word>[mm:ss.xx]<word>word</word>

export function parseA2LRC(content: string): LRCLine[] {
  const lines: LRCLine[] = []
  const contentLines = content.split('\n')
  
  for (const contentLine of contentLines) {
    if (!contentLine.trim()) continue
    
    // Skip metadata lines
    if (contentLine.startsWith('[ar:') || 
        contentLine.startsWith('[ti:') || 
        contentLine.startsWith('[al:') || 
        contentLine.startsWith('[by:') ||
        contentLine.startsWith('[offset:')) {
      continue
    }
    
    // Parse A2 Enhanced LRC format
    const parsedLine = parseA2Line(contentLine)
    if (parsedLine) {
      lines.push(parsedLine)
    }
  }
  
  return lines.sort((a, b) => a.startTime - b.startTime)
}

function parseA2Line(line: string): LRCLine | null {
  // Match patterns like:
  // [00:12.34]word1[00:12.56]word2[00:12.78]word3
  // [00:12.34]<word>word1</word>[00:12.56]<word>word2</word>
  
  // Enhanced regex to capture both simple and tagged formats
  const regex = /\[(\d{2}):(\d{2})\.(\d{2})\](?:<word>)?([^<[\]]+?)(?:<\/word>)?/g
  const matches = [...line.matchAll(regex)]
  
  if (matches.length === 0) return null
  
  const words: LRCWord[] = []
  let fullText = ''
  
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i]
    const minutes = parseInt(match[1])
    const seconds = parseInt(match[2])
    const centiseconds = parseInt(match[3])
    const startTime = minutes * 60 + seconds + centiseconds / 100
    const text = match[4].trim()
    
    if (text) {
      fullText += text
      const endTime = i < matches.length - 1 
        ? (parseInt(matches[i + 1][1]) * 60 + parseInt(matches[i + 1][2]) + parseInt(matches[i + 1][3]) / 100)
        : startTime + 3 // Default 3 seconds for last word
      
      words.push({
        text,
        startTime,
        endTime
      })
    }
  }
  
  if (words.length === 0) return null
  
  return {
    text: fullText,
    startTime: words[0].startTime,
    words,
    originalLine: line
  }
}

// Fallback for standard LRC files
export function parseStandardLRC(content: string): LRCLine[] {
  const lines: LRCLine[] = []
  const contentLines = content.split('\n')
  
  for (const contentLine of contentLines) {
    if (!contentLine.trim()) continue
    
    // Skip metadata lines
    if (contentLine.startsWith('[ar:') || 
        contentLine.startsWith('[ti:') || 
        contentLine.startsWith('[al:') || 
        contentLine.startsWith('[by:') ||
        contentLine.startsWith('[offset:')) {
      continue
    }
    
    // Parse standard LRC format: [mm:ss.xx]lyrics
    const match = contentLine.match(/^\[(\d{2}):(\d{2})\.(\d{2})\](.*)$/)
    if (match) {
      const minutes = parseInt(match[1])
      const seconds = parseInt(match[2])
      const centiseconds = parseInt(match[3])
      const startTime = minutes * 60 + seconds + centiseconds / 100
      const text = match[4].trim()
      
      if (text) {
        // Split text into words for basic highlighting
        const words = text.split(/\s+/).map((word, index, array) => {
          const wordStartTime = startTime + (index * 0.5) // Rough timing
          const wordEndTime = index < array.length - 1 
            ? startTime + ((index + 1) * 0.5)
            : startTime + 2
          
          return {
            text: word,
            startTime: wordStartTime,
            endTime: wordEndTime
          }
        })
        
        lines.push({
          text,
          startTime,
          words,
          originalLine: contentLine
        })
      }
    }
  }
  
  return lines.sort((a, b) => a.startTime - b.startTime)
}

// Auto-detect and parse LRC format
export function parseLRC(content: string): LRCLine[] {
  // Try A2 Enhanced format first
  const a2Lines = parseA2LRC(content)
  if (a2Lines.length > 0 && a2Lines.some(line => line.words.length > 1)) {
    return a2Lines
  }
  
  // Fallback to standard LRC
  return parseStandardLRC(content)
}

// Find current lyric line and word based on playback time
export function getCurrentLyricPosition(
  lyrics: LRCLine[], 
  currentTime: number
): { lineIndex: number; wordIndex: number } {
  let lineIndex = -1
  let wordIndex = -1
  
  for (let i = 0; i < lyrics.length; i++) {
    const line = lyrics[i]
    
    if (currentTime >= line.startTime) {
      lineIndex = i
      
      // Find current word in this line
      for (let j = 0; j < line.words.length; j++) {
        const word = line.words[j]
        if (currentTime >= word.startTime && currentTime < word.endTime) {
          wordIndex = j
          break
        }
      }
    } else {
      break
    }
  }
  
  return { lineIndex, wordIndex }
}