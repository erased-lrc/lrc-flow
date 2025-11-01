import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { db } from '@/lib/db'
import { parseLRC } from '@/lib/lrc-parser'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File
    const lrcFile = formData.get('lrc') as File
    const albumArtFile = formData.get('albumArt') as File
    const title = formData.get('title') as string
    const artist = formData.get('artist') as string
    const album = formData.get('album') as string

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      )
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads')
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (error) {
      // Directory already exists
    }

    // Save audio file
    const audioBytes = await audioFile.arrayBuffer()
    const audioBuffer = Buffer.from(audioBytes)
    const audioFileName = `${Date.now()}-${audioFile.name}`
    const audioPath = join(uploadsDir, audioFileName)
    await writeFile(audioPath, audioBuffer)
    const audioUrl = `/uploads/${audioFileName}`

    // Save LRC file if provided
    let lrcContent = ''
    if (lrcFile) {
      const lrcBytes = await lrcFile.arrayBuffer()
      const lrcBuffer = Buffer.from(lrcBytes)
      lrcContent = lrcBuffer.toString('utf-8')
    }

    // Save album art if provided
    let albumArtUrl = ''
    if (albumArtFile) {
      const imageBytes = await albumArtFile.arrayBuffer()
      const imageBuffer = Buffer.from(imageBytes)
      const imageFileName = `${Date.now()}-${albumArtFile.name}`
      const imagePath = join(uploadsDir, imageFileName)
      await writeFile(imagePath, imageBuffer)
      albumArtUrl = `/uploads/${imageFileName}`
    }

    // Get audio duration (we'll use a default for now, in a real app you'd parse the audio file)
    const duration = 240 // 4 minutes default

    // Create song record in database
    const song = await db.song.create({
      data: {
        title: title || audioFile.name.replace(/\.[^/.]+$/, ''),
        artist: artist || 'Unknown Artist',
        album,
        duration,
        audioUrl,
        albumArtUrl,
        lrcContent
      }
    })

    return NextResponse.json(song, { status: 201 })
  } catch (error) {
    console.error('Error uploading files:', error)
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    )
  }
}