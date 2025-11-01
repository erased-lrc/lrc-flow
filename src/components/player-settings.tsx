'use client'

import React from 'react'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePlayerStore } from '@/store/music-player'

const ACCENT_COLORS = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' }
]

const FONT_FAMILIES = [
  { name: 'Inter', value: 'Inter' },
  { name: 'Architecture Daughter', value: 'Architecture Daughter' },
  { name: 'Nunito', value: 'Nunito' },
  { name: 'Roboto', value: 'Roboto' },
  { name: 'Open Sans', value: 'Open Sans' },
  { name: 'Montserrat', value: 'Montserrat' }
]

export function PlayerSettings() {
  const {
    theme,
    accentColor,
    fontSize,
    fontFamily,
    animationSpeed,
    backgroundEffects,
    showLyrics,
    setTheme,
    setAccentColor,
    setFontSize,
    setFontFamily,
    setAnimationSpeed,
    toggleBackgroundEffects,
    setShowLyrics
  } = usePlayerStore()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Theme Settings */}
      <div className="space-y-4">
        <h4 className="font-medium">Theme</h4>
        
        <div className="space-y-2">
          <Label>Theme Mode</Label>
          <Select value={theme} onValueChange={(value: any) => setTheme(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="amoled">AMOLED Black</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Accent Color</Label>
          <div className="grid grid-cols-4 gap-2">
            {ACCENT_COLORS.map((color) => (
              <Button
                key={color.value}
                variant={accentColor === color.value ? "default" : "outline"}
                size="sm"
                className="h-8 p-0"
                onClick={() => setAccentColor(color.value)}
                style={{
                  backgroundColor: accentColor === color.value ? color.value : undefined,
                  borderColor: color.value
                }}
                title={color.name}
              >
                <div 
                  className="w-full h-full rounded"
                  style={{ backgroundColor: color.value }}
                />
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="background-effects"
            checked={backgroundEffects}
            onCheckedChange={toggleBackgroundEffects}
          />
          <Label htmlFor="background-effects">Background Effects</Label>
        </div>
      </div>

      {/* Lyrics Settings */}
      <div className="space-y-4">
        <h4 className="font-medium">Lyrics</h4>
        
        <div className="flex items-center space-x-2">
          <Switch
            id="show-lyrics"
            checked={showLyrics}
            onCheckedChange={setShowLyrics}
          />
          <Label htmlFor="show-lyrics">Show Lyrics</Label>
        </div>

        <div className="space-y-2">
          <Label>Font Size</Label>
          <Select value={fontSize} onValueChange={(value: any) => setFontSize(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Font Family</Label>
          <Select value={fontFamily} onValueChange={setFontFamily}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_FAMILIES.map((font) => (
                <SelectItem key={font.value} value={font.value}>
                  {font.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Animation Settings */}
      <div className="space-y-4">
        <h4 className="font-medium">Animations</h4>
        
        <div className="space-y-2">
          <Label>Animation Speed</Label>
          <Select value={animationSpeed} onValueChange={(value: any) => setAnimationSpeed(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="slow">Slow</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="fast">Fast</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Preview</Label>
          <div className="p-4 border rounded-lg">
            <p 
              className="text-center"
              style={{ 
                color: accentColor,
                fontFamily,
                fontSize: fontSize === 'small' ? '14px' : fontSize === 'large' ? '20px' : '16px'
              }}
            >
              Sample Lyrics Text
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}