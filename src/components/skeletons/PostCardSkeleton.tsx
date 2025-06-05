import React from 'react'

function PostCardSkeleton() {
  return (
    <div className="rounded-lg border px-4 py-3 sm:px-6 sm:py-4 animate-pulse space-y-4">
      <div className="flex space-x-3 sm:space-x-4">
        <div className="w-10 h-10 bg-muted rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="w-1/3 h-4 bg-muted rounded" />
          <div className="w-1/2 h-3 bg-muted rounded" />
          <div className="w-4/5 h-3 bg-muted rounded" />
        </div>
      </div>
      <div className="w-full h-3 bg-muted rounded" />
      <div className="w-5/6 h-3 bg-muted rounded" />
      <div className="w-2/3 h-3 bg-muted rounded" />
    </div>
  )
}

export default PostCardSkeleton