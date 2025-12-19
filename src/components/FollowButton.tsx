"use client"

import React, { useState, useCallback, memo } from 'react'
import { Button } from './ui/button'
import { toggleFollow } from '@/action/user.action';
import { Loader2Icon } from 'lucide-react';
import { toast } from 'sonner';


function FollowButton({ userId }: { userId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleFollow = useCallback(async () => {
    setIsLoading(true);

    try {
      await toggleFollow(userId);
      toast.success("Followed successfully")
    } catch (error) {
      toast.error("Failed to follow")
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  return (
    <Button
      size={"sm"}
      variant={"secondary"}
      onClick={handleFollow}
      disabled={isLoading}
      className="w-20"
    >
      {isLoading ? <Loader2Icon className="size-4 animate-spin" /> : "Follow"}
    </Button>
  );
}

export default memo(FollowButton)