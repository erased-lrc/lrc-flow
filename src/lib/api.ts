import { Song } from '@/store/music-player'

const API_BASE = '/api'

export const api = {
  // Songs
  async getSongs(): Promise<Song[]> {
    const response = await fetch(`${API_BASE}/songs`)
    if (!response.ok) throw new Error('Failed to fetch songs')
    return response.json()
  },

  async createSong(songData: Partial<Song>): Promise<Song> {
    const response = await fetch(`${API_BASE}/songs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(songData),
    })
    if (!response.ok) throw new Error('Failed to create song')
    return response.json()
  },

  async deleteSong(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/songs/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to delete song')
  },

  // File Upload
  async uploadFiles(formData: FormData): Promise<Song> {
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    })
    if (!response.ok) throw new Error('Failed to upload files')
    return response.json()
  }
}