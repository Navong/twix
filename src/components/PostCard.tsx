"use client"

import React, { useEffect, useState, memo, useCallback } from 'react'
import { Card, CardContent } from './ui/card'
import Link from 'next/link'
import Image from 'next/image'
import { Avatar, AvatarImage } from './ui/avatar'
import { Button } from './ui/button'
import { HeartIcon, LogInIcon, MessageCircleIcon, PencilIcon, TrashIcon } from 'lucide-react'
import { SignInButton, useUser } from '@clerk/nextjs'
import { formatDistanceToNow } from "date-fns";
import { createComment, deletePost, getPosts, toggleLike, editComment, deleteComment } from '@/action/post.action'
import { TextareaWithButton } from './ui/textarea'
import { toast } from 'sonner'
import DeleteAltertDialog from './DeleteAltertDialog'
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from './ui/dialog'
import dynamic from 'next/dynamic'

// Dynamically import CreatePost only when needed (for edit mode)
const CreatePost = dynamic(() => import('./CreatePost'), {
    loading: () => <div className="animate-pulse h-32 bg-muted rounded-lg" />,
})

type Posts = Awaited<ReturnType<typeof getPosts>>
type Post = Posts[number]

// Optimized PostImage component with proper sizing and lazy loading
const PostImage = memo(function PostImage({ src, alt, className, priority = false }: { 
    src: string
    alt: string
    className?: string
    priority?: boolean
}) {
    // Check if it's a GIF (from Giphy)
    const isGif = src.includes('giphy.com')
    
    return (
        <Image
            src={src}
            alt={alt}
            width={448}
            height={320}
            className={className}
            loading={priority ? "eager" : "lazy"}
            placeholder="blur"
            blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAUH/8QAIhAAAgEDAwUBAAAAAAAAAAAAAQIDAAQRBRIhBhMiMUFR/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAZEQACAwEAAAAAAAAAAAAAAAABAgADESH/2gAMAwEAAhEDEEEBAAD/ANIudRiuZwZVQqQMcgZ4ooooLamW1M//2Q=="
            unoptimized={isGif} // GIFs should not be optimized to preserve animation
        />
    )
})

function PostCard({ post, dbUserId }: { post: Post, dbUserId: string | null }) {
    const { user } = useUser()
    const [newComment, setNewComment] = useState("")
    const [isCommenting, setIsCommenting] = useState(false)
    const [isLiking, setIsLiking] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [hasLiked, setHasLiked] = useState(false)
    const [optimisticLikes, setOptimisticLikes] = useState(post._count.likes)
    const [showComments, setShowComments] = useState(false)

    const [isEditingPost, setIsEditingPost] = useState(false);

    useEffect(() => {
        setHasLiked(post.likes.some((like) => like.userId === dbUserId))
    }, [post, dbUserId])

    const handleLike = useCallback(async () => {
        if (isLiking) return;
        try {
            setIsLiking(true)
            setHasLiked(prev => !prev) // liked -> unliked, vice versa
            setOptimisticLikes(prev => prev + (hasLiked ? -1 : 1))
            await toggleLike(post.id)
        } catch (error) {
            setOptimisticLikes(post._count.likes)
            setHasLiked(post.likes.some((like) => like.userId === dbUserId)) // reset hasLiked state
        } finally {
            setIsLiking(false)
        }
    }, [isLiking, hasLiked, post.id, post._count.likes, post.likes, dbUserId])

    const handleAddComment = useCallback(async () => {
        if (isCommenting || !newComment.trim()) return
        try {
            setIsCommenting(true)
            const result = await createComment(post.id, newComment)
            if (result?.success) {
                toast.success("Commented successfully")
                setNewComment("")
            }
        } catch (error) {
            toast.error("Failed to comment")
        } finally {
            setIsCommenting(false)
        }
    }, [isCommenting, newComment, post.id])

    const handleDeletePost = useCallback(async () => {
        if (isDeleting) return
        try {
            setIsDeleting(true)
            const result = await deletePost(post.id)
            if (result?.success) toast.success("Post deleted successfully")
        } catch (error) {
            toast.error("Failed to delete post")
        } finally {
            setIsDeleting(false)
        }
    }, [isDeleting, post.id])


    return (
        <Card className="overflow-hidden">
            <CardContent className="p-4 sm:px-6">
                <div className="space-y-4">
                    <div className="flex space-x-3 sm:space-x-4">
                        <Link href={`/profile/${post.author.username}`}>
                            <Avatar className="size-4 sm:w-8 sm:h-8">
                                <AvatarImage src={post.author.image ?? "/avatar.png"} />
                            </Avatar>
                        </Link>

                        {/* POST HEADER & TEXT CONTENT */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 truncate">
                                    <Link
                                        href={`/profile/${post.author.username}`}
                                        className="font-semibold truncate"
                                    >
                                        {post.author.name}
                                    </Link>
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                        <Link href={`/profile/${post.author.username}`}>@{post.author.username}</Link>
                                        <span>•</span>
                                        <span>{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                                    </div>
                                </div>
                                {/* Check if current user is the post author */}
                                {dbUserId === post.author.id && (
                                    <div className="flex items-center space-x-2">
                                        <DeleteAltertDialog isDeleting={isDeleting} onDelete={handleDeletePost} />
                                        <Dialog open={isEditingPost} onOpenChange={setIsEditingPost}>
                                            <DialogTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-muted-foreground hover:text-blue-500 -mr-2"
                                                >
                                                    <PencilIcon className="size-4" />
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Edit Post</DialogTitle>
                                                </DialogHeader>
                                                <CreatePost
                                                    mode="edit"
                                                    postId={post.id}
                                                    initialContent={post.content ?? undefined}
                                                    initialImageUrl={post.image && !post.image.includes("giphy") ? post.image : null}
                                                    initialGifUrl={post.image && post.image.includes("giphy") ? post.image : null}
                                                    onDone={() => setIsEditingPost(false)}
                                                />
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                )}
                            </div>
                            <p className="mt-2 text-sm text-foreground break-words">{post.content}</p>
                        </div>
                    </div>

                    {/* POST IMAGE */}
                    {post.image && (
                        <Dialog>
                            <DialogTrigger asChild>
                                <div className="w-full max-w-md mx-auto cursor-pointer">
                                    <PostImage
                                        src={post.image}
                                        alt="Post content"
                                        className="w-full max-h-80 object-contain rounded-lg"
                                    />
                                </div>
                            </DialogTrigger>
                            <DialogContent className="max-w-5xl max-h-[95vh] p-4 overflow-y-auto overflow-x-hidden">
                                <DialogHeader>
                                    <DialogTitle>Image Preview</DialogTitle>
                                    <DialogClose className="absolute top-3 right-3" />
                                </DialogHeader>
                                <div className="relative w-full aspect-auto">
                                    <Image
                                        src={post.image}
                                        alt="Post content"
                                        width={1200}
                                        height={800}
                                        className="w-full h-full object-contain mx-auto"
                                        unoptimized={post.image.includes('giphy.com')}
                                        priority
                                    />
                                </div>
                            </DialogContent>
                        </Dialog>
                    )}

                    {/* LIKE & COMMENT BUTTONS */}
                    <div className="flex items-center pt-2 space-x-4">
                        {user ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                className={`text-muted-foreground gap-2 ${hasLiked ? "text-red-500 hover:text-red-600" : "hover:text-red-500"
                                    }`}
                                onClick={handleLike}
                            >
                                {hasLiked ? (
                                    <HeartIcon className="size-5 fill-current" />
                                ) : (
                                    <HeartIcon className="size-5" />
                                )}
                                <span>{optimisticLikes}</span>
                            </Button>
                        ) : (
                            <SignInButton mode="modal">
                                <Button variant="ghost" size="sm" className="text-muted-foreground gap-2">
                                    <HeartIcon className="size-5" />
                                    <span>{optimisticLikes}</span>
                                </Button>
                            </SignInButton>
                        )}

                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground gap-2 hover:text-blue-500"
                            onClick={() => setShowComments((prev) => !prev)}
                        >
                            <MessageCircleIcon
                                className={`size-5 ${showComments ? "fill-blue-500 text-blue-500" : ""}`}
                            />
                            <span>{post.comments.length}</span>
                        </Button>
                    </div>


                    {/* COMMENTS SECTION */}
                    {showComments && (
                        <div className="space-y-4 pt-4 border-t">
                            <div className="space-y-4">
                                {/* DISPLAY COMMENTS */}
                                {post.comments.map((comment) => (
                                    <CommentItem key={comment.id} comment={comment} dbUserId={dbUserId} />
                                ))}
                            </div>

                            {user ? (
                                <div className="relative flex">
                                    <Avatar className="absolute top-2 left-2 size-8">
                                        <AvatarImage src={user?.imageUrl || "/avatar.png"} />
                                    </Avatar>
                                    <div className="flex-1 pl-12">
                                        <TextareaWithButton
                                            placeholder="Write a comment..."
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            isCommenting={isCommenting}
                                            onSubmit={handleAddComment}
                                            className="min-h-[30px] resize-none"
                                        />
                                        {isCommenting && (
                                            <p className="text-xs text-muted-foreground mt-1">Posting...</p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-center p-4 border rounded-lg bg-muted/50">
                                    <SignInButton mode="modal">
                                        <Button variant="outline" className="gap-2">
                                            <LogInIcon className="size-4" />
                                            Sign in to comment
                                        </Button>
                                    </SignInButton>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

// Memoize PostCard to prevent unnecessary re-renders
export default memo(PostCard)

// Memoized CommentItem component
const CommentItem = memo(function CommentItem({ comment, dbUserId }: { comment: Post['comments'][number], dbUserId: string | null }) {
    const isCommentAuthor = dbUserId === comment.author.id;
    const [isEditingComment, setIsEditingComment] = useState(false);
    const [editedCommentContent, setEditedCommentContent] = useState(comment.content);

    const handleEditComment = async () => {
        try {
            const result = await editComment(comment.id, editedCommentContent);
            if (result?.success) {
                toast.success("Comment edited successfully");
                setIsEditingComment(false);
            }
        } catch (error) {
            toast.error("Failed to edit comment");
        }
    };

    const handleDeleteComment = async () => {
        try {
            const result = await deleteComment(comment.id);
            if (result?.success) toast.success("Comment deleted successfully");
        } catch (error) {
            toast.error("Failed to delete comment");
        }
    };

    return (
        <div className="flex space-x-3">
            <Avatar className="size-5 flex-shrink-0">
                <AvatarImage src={comment.author.image ?? "/avatar.png"} />
            </Avatar>
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-sm">{comment.author.name}</span>
                    <span className="text-sm text-muted-foreground">
                        @{comment.author.username}
                    </span>
                    <span className="text-sm text-muted-foreground">·</span>
                    <span className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.createdAt))} ago
                    </span>
                </div>
                <div className="flex justify-between items-start gap-2">
                    <p className="text-sm break-words pt-2">{comment.content}</p>
                    {isCommentAuthor && (
                        <div className="flex space-x-2 mt-1">
                            <Button size="xs" variant="ghost" onClick={() => setIsEditingComment(true)}>
                                <PencilIcon className="size-3" />
                            </Button>
                            <Button size="xs" variant="ghost" onClick={handleDeleteComment}>
                                <TrashIcon className="size-3" />
                            </Button>
                        </div>
                    )}
                </div>

                <Dialog open={isEditingComment} onOpenChange={setIsEditingComment}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Comment</DialogTitle>
                        </DialogHeader>
                        <TextareaWithButton
                            value={editedCommentContent}
                            onChange={(e) => setEditedCommentContent(e.target.value)}
                            onSubmit={handleEditComment}
                            placeholder="Edit your comment..."
                        />
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
})