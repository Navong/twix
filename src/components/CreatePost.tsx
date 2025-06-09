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
import ImageUpload from './ImagePicker';
import Image from 'next/image';
import { fileToBase64 } from '@/lib/utils';
import GifPicker from './GifPicker';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

function CreatePost() {
    const { user } = useUser();
    const [content, setContent] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [isPosting, setIsPosting] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [showGifPicker, setShowGifPicker] = useState(false);
    const [gifUrl, setGifUrl] = useState<string | null>(null);
    const [showImageUpload, setShowImageUpload] = useState(false);


    const handleSubmit = async () => {
        if (!content.trim() && !imageFile && !gifUrl) return;

        setIsPosting(true);
        try {
            let imageData = null;

            if (imageFile) {
                imageData = await fileToBase64(imageFile);
            }

            const result = await createPost(content, imageData || gifUrl || null);
            if (result?.success) {
                setContent("");
                setImageFile(null);
                setGifUrl(null);
                setShowImageUpload(false);
                setShowGifPicker(false);

                toast.success("Post created successfully");
            }

        } catch (error) {
            console.error("Failed to create post", error);
            toast.error("Failed to create post");
        } finally {
            setIsPosting(false);
        }
    };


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

                    {gifUrl && (
                        <div className="relative border rounded-lg p-4 space-y-2">
                            <img
                                src={gifUrl}
                                alt="GIF Preview"
                                width={200}
                                height={200}
                            />
                            <Button
                                type="button"
                                className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl leading-none"
                                onClick={() => {
                                    setGifUrl(null);
                                    setShowImageUpload(false);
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
                                disabled={isPosting || !!gifUrl}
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
                                disabled={isPosting || !!imageFile}
                            >
                                GIF
                            </Button>
                        </div>
                        <Button
                            className="flex items-center"
                            onClick={handleSubmit}
                            disabled={(!content.trim() && !imageFile && !gifUrl) || isPosting}
                        >
                            {isPosting ? (
                                <>
                                    <Loader2Icon className="size-4 mr-2 animate-spin" />
                                    Posting...
                                </>
                            ) : (
                                <>
                                    <SendIcon className="size-4 mr-2" />
                                    Post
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
                        }}
                    />
                </DialogContent>
            </Dialog>
        </Card>
    )
}

export default CreatePost