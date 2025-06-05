"use client";

import { useUser } from '@clerk/nextjs';
import React, { useState } from 'react'
import { Card, CardContent } from './ui/card';
import { Avatar } from './ui/avatar';
import { AvatarImage } from '@radix-ui/react-avatar';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { ImageIcon, Loader2Icon, SendIcon } from 'lucide-react';
import createPost from '@/action/post.action';
import { toast } from 'sonner';

function CreatePost() {
    const { user } = useUser();
    const [content, setContent] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [isPosting, setIsPosting] = useState(false);
    const [showImageUpload, setShowImageUpload] = useState(false);

    const handleSubmit = async () => {
        if (!content.trim() && !imageUrl) return;

        setIsPosting(true);
        try {
            const result = await createPost(content, imageUrl);
            if (result?.success) {
                // reset the form
                setContent("");
                setImageUrl("");
                setShowImageUpload(false);
                toast.success("Post created successfully")
            }
        } catch (error) {
            console.error("Failed to create post", error);
            toast.error("Failed to create post")
        } finally {
            setIsPosting(false);
        }
    }

    return (
        <Card className="mb-6">
            <CardContent className="">
                <div className='space-y-4'>
                    <div className="relative w-full">
                        <Avatar className="absolute top-4 left-4 w-6 h-6">
                            <AvatarImage src={user?.imageUrl || "/avatar.png"} />
                        </Avatar>
                        <Textarea
                            placeholder="What's on your mind?"
                            className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-4 text-base pr-24 pl-14"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isPosting}
                        />
                        <div className="absolute bottom-2 right-2 flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-primary p-1"
                                onClick={() => setShowImageUpload(!showImageUpload)}
                                disabled={isPosting}
                            >
                                <ImageIcon className="w-4 h-4" />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="p-1"
                                onClick={handleSubmit}
                                disabled={(!content.trim() && !imageUrl) || isPosting}
                            >
                                {isPosting ? (
                                    <Loader2Icon className="w-4 h-4 animate-spin" />
                                ) : (
                                    <SendIcon className="w-4 h-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default CreatePost