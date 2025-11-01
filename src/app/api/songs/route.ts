import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const songs = await db.song.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(songs)
  } catch (error) {
    console.error('Error fetching songs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch songs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, artist, album, duration, audioUrl, albumArtUrl, lrcContent } = body
    
    if (!title || !artist || !duration || !audioUrl) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const song = await db.song.create({
      data: {
        title,
        artist,
        album,
        duration,
        audioUrl,
        albumArtUrl,
        lrcContent
      }
    })
    
    return NextResponse.json(song, { status: 201 })
  } catch (error) {
    console.error('Error creating song:', error)
    return NextResponse.json(
      { error: 'Failed to create song' },
      { status: 500 }
    )
  }
}