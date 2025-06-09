"use client"
import React from 'react'
import { GiphyFetch } from '@giphy/js-fetch-api'
import { Grid } from '@giphy/react-components'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'

const apikey = process.env.NEXT_PUBLIC_GIPHY_API_KEY
if(!apikey) {
    throw new Error('NEXT_PUBLIC_GIPHY_API_KEY is not defined')
}

const gf = new GiphyFetch(apikey)

interface GifPickerProps {
    isOpen: boolean
    onClose: () => void
    onGifSelect: (gif: any) => void
}

export default function GifPicker({ isOpen, onClose, onGifSelect } : GifPickerProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-auto max-w-[520px] max-h-[80vh] overflow-y-auto overflow-x-hidden p-4">
        <DialogHeader>
          <DialogTitle>Pick a GIF</DialogTitle>
        </DialogHeader>
        <Grid
          width={480}
          columns={3}
          fetchGifs={(offset) => gf.trending({ offset, limit: 9 })}
          onGifClick={(gif, e) => {
            e.preventDefault();
            onGifSelect(gif);
            onClose();
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
