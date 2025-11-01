'use client'

import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, Music, FileText, Image } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePlayerStore, Song } from '@/store/music-player'
import { parseLRC } from '@/lib/lrc-parser'
import { api } from '@/lib/api'

interface UploadedFile {
  file: File
  url: string
  type: 'audio' | 'lrc' | 'image'
}

export function FileUpload() {
  const { addToPlaylist, setLyrics, setCurrentSong } = usePlayerStore()
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const lrcInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return

    const newFiles: UploadedFile[] = []
    
    Array.from(files).forEach(file => {
      const fileType = getFileType(file)
      if (fileType) {
        const url = URL.createObjectURL(file)
        newFiles.push({ file, url, type: fileType })
      }
    })

    setUploadedFiles(prev => [...prev, ...newFiles])
  }

  const getFileType = (file: File): 'audio' | 'lrc' | 'image' | null => {
    if (file.type.startsWith('audio/')) return 'audio'
    if (file.name.endsWith('.lrc')) return 'lrc'
    if (file.type.startsWith('image/')) return 'image'
    return null
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => {
      const newFiles = prev.filter((_, i) => i !== index)
      // Revoke URL to prevent memory leaks
      if (prev[index]) {
        URL.revokeObjectURL(prev[index].url)
      }
      return newFiles
    })
  }

  const processFiles = async () => {
    setIsProcessing(true)
    
    try {
      // Group files by name (without extension)
      const fileGroups: { [key: string]: { audio?: File, lrc?: File, image?: File } } = {}
      
      uploadedFiles.forEach(uploadedFile => {
        const baseName = uploadedFile.file.name.replace(/\.[^/.]+$/, '')
        if (!fileGroups[baseName]) {
          fileGroups[baseName] = {}
        }
        if (uploadedFile.type === 'audio') fileGroups[baseName].audio = uploadedFile.file
        if (uploadedFile.type === 'lrc') fileGroups[baseName].lrc = uploadedFile.file
        if (uploadedFile.type === 'image') fileGroups[baseName].image = uploadedFile.file
      })

      // Process each group
      for (const [baseName, group] of Object.entries(fileGroups)) {
        if (group.audio) {
          const formData = new FormData()
          formData.append('audio', group.audio)
          if (group.lrc) formData.append('lrc', group.lrc)
          if (group.image) formData.append('albumArt', group.image)
          formData.append('title', baseName)
          formData.append('artist', 'Unknown Artist')

          const song = await api.uploadFiles(formData)
          
          // Convert to store format
          const storeSong: Song = {
            id: song.id,
            title: song.title,
            artist: song.artist,
            album: song.album || undefined,
            duration: song.duration,
            audioUrl: song.audioUrl,
            albumArt: song.albumArtUrl || undefined,
            lrcContent: song.lrcContent || undefined
          }

          addToPlaylist(storeSong)

          // If this is the first song, set it as current and parse lyrics
          if (Object.keys(fileGroups)[0] === baseName) {
            setCurrentSong(storeSong)
            if (song.lrcContent) {
              const lyrics = parseLRC(song.lrcContent)
              setLyrics(lyrics)
            }
          }
        }
      }

      // Clear uploaded files after processing
      setUploadedFiles([])
    } catch (error) {
      console.error('Error processing files:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const getFileIcon = (type: 'audio' | 'lrc' | 'image') => {
    switch (type) {
      case 'audio': return <Music className="h-4 w-4" />
      case 'lrc': return <FileText className="h-4 w-4" />
      case 'image': return <Image className="h-4 w-4" />
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="flex flex-col h-full">
      {/* Upload Area */}
      <Card 
        className={`
          border-2 border-dashed transition-all duration-200
          ${isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-6">
          <div className="text-center">
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Upload Music Files</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Drag and drop audio files, LRC lyrics, and album art here
            </p>
            
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                onClick={() => audioInputRef.current?.click()}
                className="w-full"
              >
                <Music className="h-4 w-4 mr-2" />
                Select Audio Files
              </Button>
              
              <Button
                variant="outline"
                onClick={() => lrcInputRef.current?.click()}
                className="w-full"
              >
                <FileText className="h-4 w-4 mr-2" />
                Select LRC Files
              </Button>
              
              <Button
                variant="outline"
                onClick={() => imageInputRef.current?.click()}
                className="w-full"
              >
                <Image className="h-4 w-4 mr-2" />
                Select Album Art
              </Button>
            </div>
          </div>
          
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          
          <input
            ref={lrcInputRef}
            type="file"
            accept=".lrc"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </CardContent>
      </Card>

      {/* File List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-sm font-medium">Files to Process</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUploadedFiles([])}
            >
              Clear All
            </Button>
          </div>
          
          <div className="flex-1 space-y-2 mb-4">
            <AnimatePresence>
              {uploadedFiles.map((uploadedFile, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card className="p-3">
                    <div className="flex items-center gap-3">
                      {getFileIcon(uploadedFile.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {uploadedFile.file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(uploadedFile.file.size)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          <Button
            onClick={processFiles}
            disabled={isProcessing}
            className="w-full"
          >
            {isProcessing ? 'Processing...' : 'Add to Playlist'}
          </Button>
        </div>
      )}
    </div>
  )
}