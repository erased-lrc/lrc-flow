# LRC Flow - Advanced Music & Lyrics Player

A sophisticated web-based music player with granular A2 Enhanced LRC file support, featuring word-by-word and syllable-by-syllable lyrics synchronization with smooth karaoke-style highlighting.

## 🎵 Features

### Core Player Functionality
- **Advanced Audio Playback**: Full-featured music player with play, pause, skip, shuffle, and repeat controls
- **Progress Bar**: Interactive timeline with current/total time indicators
- **Volume Control**: Adjustable volume with visual feedback
- **Playlist Management**: Create, manage, and organize your music library

### Revolutionary Lyrics Display
- **A2 Enhanced LRC Support**: Parse and display word-level timed lyrics
- **Progressive Highlighting**: Full line highlights first, followed by individual word/syllable progression
- **Smooth Animations**: Non-disjointed, fluid transitions between lyrics
- **Visual Distinction**: Clear differentiation between past, current, and upcoming lyrics
- **Interactive Navigation**: Click on any lyric line to jump to that position
- **Dual View Modes**: Switch between synced and static lyrics display
- **Fullscreen Mode**: Immersive lyrics-only viewing experience

### Customization & Themes
- **Multiple Themes**: Dark, Light, and AMOLED Black themes
- **Accent Colors**: 8 vibrant color options for UI highlighting
- **Typography**: Multiple font families including Architecture Daughter and Nunito
- **Font Sizing**: Small, medium, and large text options
- **Animation Speed**: Control the pace of lyric transitions
- **Background Effects**: Toggle visual enhancements

### File Management
- **Multi-Format Support**: Upload audio files, LRC lyrics, and album art
- **Smart File Matching**: Automatically groups related files by name
- **Drag & Drop**: Intuitive file upload interface
- **Database Storage**: Persistent storage with SQLite and Prisma

### Responsive Design
- **Mobile-First**: Optimized for phones and tablets
- **Touch-Friendly**: Large controls for easy interaction
- **Adaptive Layout**: Single column on mobile, dual column on desktop
- **Responsive Panels**: Side panels adapt to screen size

## 🛠 Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 with shadcn/ui components
- **State Management**: Zustand with persistence
- **Database**: Prisma ORM with SQLite
- **Animations**: Framer Motion
- **UI Components**: Complete shadcn/ui library with Lucide icons

## 📁 Project Structure

```
src/
├── app/
│   ├── api/              # Backend API routes
│   │   ├── songs/        # Song management endpoints
│   │   └── upload/       # File upload endpoint
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main page
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── music-player.tsx  # Main player component
│   ├── lyrics-display.tsx # Advanced lyrics rendering
│   ├── playlist-manager.tsx # Playlist management
│   ├── file-upload.tsx   # File upload interface
│   ├── player-settings.tsx # Customization panel
│   └── demo-songs.tsx    # Demo content
├── lib/
│   ├── db.ts             # Database client
│   ├── lrc-parser.ts     # A2 Enhanced LRC parser
│   ├── api.ts            # API client
│   └── utils.ts          # Utility functions
├── store/
│   └── music-player.ts   # Zustand store
└── hooks/                # Custom React hooks
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   ```bash
   npm run db:push
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 Usage

### Adding Music
1. Click the "Upload" button or drag files onto the upload area
2. Select audio files (MP3, WAV, etc.)
3. Optionally add corresponding LRC files and album art
4. Files with the same name are automatically grouped

### Playing Music
1. Select a song from your playlist
2. Use the playback controls to play, pause, skip tracks
3. Adjust volume using the slider
4. Toggle shuffle and repeat as needed

### Using Lyrics
1. Lyrics automatically sync with playback
2. Click on any line to jump to that position
3. Switch between synced and static views using tabs
4. Enter fullscreen mode for immersive reading
5. Customize appearance in settings

### Customization
1. Open the settings panel
2. Choose your preferred theme and accent color
3. Adjust font size and family
4. Control animation speed
5. Toggle background effects

## 🎯 A2 Enhanced LRC Format

The player supports the A2 Enhanced LRC format for granular timing:

```
[mm:ss.xx]<word>word1</word>[mm:ss.xx]<word>word2</word>[mm:ss.xx]<word>word3</word>
```

Example:
```
[00:12.34]<word>Sore</word>[00:12.56]<word>demo</word>[00:12.78]<word>kimi</word>[00:13.00]<word>wa</word>[00:13.22]<word>yukundaro</word>
```

The player also supports standard LRC format as fallback.

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema
- `npm run db:generate` - Generate Prisma client

### Code Quality
The project uses ESLint for code quality and follows TypeScript best practices.

## 📱 Mobile Features

- **Touch-Optimized Controls**: Large buttons for easy interaction
- **Responsive Layout**: Adapts to different screen sizes
- **Swipe Gestures**: Navigate through lyrics and playlists
- **Mobile Upload**: Easy file upload from mobile devices

## 🎨 Design Principles

- **Accessibility**: Semantic HTML, ARIA support, keyboard navigation
- **Performance**: Optimized animations and efficient rendering
- **User Experience**: Intuitive interface with smooth interactions
- **Visual Design**: Modern, clean aesthetic with thoughtful micro-interactions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Inspired by Poweramp's design philosophy
- Built with modern web technologies
- Enhanced by the open-source community