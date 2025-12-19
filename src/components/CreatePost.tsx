"use client";

import { useUser } from '@clerk/nextjs';
import React, { useState, useEffect, useCallback, memo } from 'react'
import { Card, CardContent } from './ui/card';
import { Avatar } from './ui/avatar';
import { AvatarImage } from '@radix-ui/react-avatar';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { ImageIcon, Loader2Icon, SendIcon } from 'lucide-react';
import createPost, { editPost } from '@/action/post.action';
import { toast } from 'sonner';
import Image from 'next/image';
import { fileToBase64 } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import dynamic from 'next/dynamic';

// Dynamically import heavy components - they're only needed when user clicks buttons
const GifPicker = dynamic(() => import('./GifPicker'), {
    loading: () => <div className="animate-pulse h-64 bg-muted rounded-lg" />,
    ssr: false, // GifPicker uses browser APIs
});

const ImageUpload = dynamic(() => import('./ImagePicker'), {
    loading: () => <div className="animate-pulse h-32 bg-muted rounded-lg" />,
});

interface CreatePostProps {
    mode?: 'create' | 'edit';
    postId?: string;
    initialContent?: string;
    initialImageUrl?: string | null;
    initialGifUrl?: string | null;
    onDone?: () => void;
}

function CreatePost({ mode = 'create', postId, initialContent = "", initialImageUrl = null, initialGifUrl = null, onDone }: CreatePostProps) {
    const { user } = useUser();
    const [content, setContent] = useState(initialContent);
    const [existingImageUrl, setExistingImageUrl] = useState<string | null>(initialImageUrl);
    const [isPosting, setIsPosting] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [showGifPicker, setShowGifPicker] = useState(false);
    const [gifUrl, setGifUrl] = useState<string | null>(initialGifUrl);
    const [showImageUpload, setShowImageUpload] = useState(false);

    // Sync state when initialContent or initialImageUrl changes (in case props change)
    useEffect(() => {
        setContent(initialContent);
    }, [initialContent]);

    useEffect(() => {
        setExistingImageUrl(initialImageUrl);
    }, [initialImageUrl]);

    useEffect(() => {
        setGifUrl(initialGifUrl);
    }, [initialGifUrl]);

    const handleSubmit = useCallback(async () => {
        if (!content.trim() && !imageFile && !gifUrl && !existingImageUrl) return;

        setIsPosting(true);
        try {
            let imageData = null;

            if (imageFile) {
                imageData = await fileToBase64(imageFile);
            } else if (gifUrl) {
                imageData = gifUrl;
            } else if (existingImageUrl) {
                imageData = existingImageUrl;
            }

            if (mode === 'edit' && postId) {
                const result = await editPost(postId, content, imageData);
                if (result?.success) {
                    toast.success("Post updated successfully");
                    if (onDone) onDone();
                } else {
                    toast.error("Failed to update post");
                }
            } else {
                const result = await createPost(content, imageData || null);
                if (result?.success) {
                    setContent("");
                    setImageFile(null);
                    setGifUrl(null);
                    setExistingImageUrl(null);
                    setShowImageUpload(false);
                    setShowGifPicker(false);

                    toast.success("Post created successfully");
                } else {
                    toast.error("Failed to create post");
                }
            }

        } catch (error) {
            console.error("Failed to create/edit post", error);
            toast.error(mode === 'edit' ? "Failed to update post" : "Failed to create post");
        } finally {
            setIsPosting(false);
        }
    }, [content, imageFile, gifUrl, existingImageUrl, mode, postId, onDone]);


    return (
        <Card className="mb-6">
            <CardContent className="">
                <div className='space-y-4'>
                    <div className="flex space-x-4">
                        <Avatar className="w-10 h-10">
                            <AvatarImage src={user?.imageUrl || "/avatar.png"} />
                        </Avatar>
                        <Textarea
                            placeholder="What's on your mind?"
                            className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-0 text-base"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isPosting}
                        />
                    </div>

                    {existingImageUrl && !gifUrl && !imageFile && (
                        <div className="relative border rounded-lg p-4 space-y-2">
                            <Image
                                src={existingImageUrl}
                                alt="Image Preview"
                                width={200}
                                height={200}
                                className="object-contain"
                                unoptimized={existingImageUrl.includes('giphy.com')}
                            />
                            <Button
                                type="button"
                                className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl leading-none"
                                onClick={() => {
                                    setExistingImageUrl(null);
                                }}
                                disabled={isPosting}
                            >
                                &times;
                            </Button>
                        </div>
                    )}

                    {gifUrl && !imageFile && (
                        <div className="relative border rounded-lg p-4 space-y-2">
                            <Image
                                src={gifUrl}
                                alt="GIF Preview"
                                width={200}
                                height={200}
                                className="object-contain"
                                unoptimized // GIFs should not be optimized to preserve animation
                            />
                            <Button
                                type="button"
                                className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl leading-none"
                                onClick={() => {
                                    setGifUrl(null);
                                }}
                                disabled={isPosting}
                            >
                                &times;
                            </Button>
                        </div>
                    )}

                    {imageFile && (
                        <div className="relative border rounded-lg p-4 space-y-2">
                            <Image
                                src={URL.createObjectURL(imageFile)}
                                alt="Image Preview"
                                width={200}
                                height={200}
                            />
                            <Button
                                type="button"
                                className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl leading-none"
                                onClick={() => setImageFile(null)}
                                disabled={isPosting}
                            >
                                &times;
                            </Button>
                        </div>
                    )}

                    <div className="flex items-center justify-between border-t pt-4">
                        <div className="flex space-x-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-primary"
                                onClick={() => setShowImageUpload(!showImageUpload)}
                                disabled={isPosting || !!gifUrl || !!imageFile}
                            >
                                <ImageIcon className="size-4 mr-2" />
                                Photo
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-primary"
                                onClick={() => setShowGifPicker(true)}
                                disabled={isPosting || !!imageFile || !!existingImageUrl}
                            >
                                GIF
                            </Button>
                        </div>
                        <Button
                            className="flex items-center"
                            onClick={handleSubmit}
                            disabled={(!content.trim() && !imageFile && !gifUrl && !existingImageUrl) || isPosting}
                        >
                            {isPosting ? (
                                <>
                                    <Loader2Icon className="size-4 mr-2 animate-spin" />
                                    {mode === 'edit' ? 'Updating...' : 'Posting...'}
                                </>
                            ) : (
                                <>
                                    <SendIcon className="size-4 mr-2" />
                                    {mode === 'edit' ? 'Update' : 'Post'}
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
            <GifPicker
                isOpen={showGifPicker}
                onClose={() => setShowGifPicker(false)}
                onGifSelect={(gif) => {
                    if (!gif || !gif.images || !gif.images.original || !gif.images.original.url) return;

                    setGifUrl(gif.images.original.url);
                    setImageFile(null);
                    setShowGifPicker(false);
                    setShowImageUpload(false);
                    setExistingImageUrl(null);
                }}
            />
            <Dialog open={showImageUpload} onOpenChange={setShowImageUpload}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Pick an Image</DialogTitle>
                    </DialogHeader>
                    <ImageUpload
                        imageFile={imageFile}
                        setImageFile={(file) => {
                            setImageFile(file);
                            setGifUrl(null);
                            setShowGifPicker(false);
                            setShowImageUpload(false);
                            setExistingImageUrl(null);
                        }}
                    />
                </DialogContent>
            </Dialog>
        </Card>
    )
}

export default memo(CreatePost)