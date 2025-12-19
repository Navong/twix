"use server";

import { currentUser } from "@clerk/nextjs/server";
import { getDbUserId } from "./user.action";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import cloudinary from "@/lib/cloudinary";

export default async function createPost(content: string, imageData?: string | null, gifUrl?: string | null) {
    try {
        const userId = await getDbUserId();
        if (!userId) return;

        let uploadedImageUrl = "";
        let uploadedImagePublicId = "";

        // Upload image to Cloudinary if imageData is provided
        if (imageData) {
            const uploadResult = await cloudinary.uploader.upload(imageData, {
                folder: "twitter_clone_posts", // optional: to organize in Cloudinary
            });
            uploadedImageUrl = uploadResult.secure_url;
            uploadedImagePublicId = uploadResult.public_id;
        }

        // Save post in DB
        const post = await prisma.post.create({
            data: {
                authorId: userId,
                content,
                image: uploadedImageUrl,
                imagePublicId: uploadedImagePublicId
            },
        });

        revalidatePath("/");
        return { success: true, post };
    } catch (error) {
        console.log("[CREATE_POST_ERROR]", error);
        return { success: false, error: "Failed to create post" };
    }
}

// Default page size for pagination
const DEFAULT_PAGE_SIZE = 10;

export async function getPosts(page: number = 1, pageSize: number = DEFAULT_PAGE_SIZE) {
    try {
        const skip = (page - 1) * pageSize;
        
        const [posts, totalCount] = await Promise.all([
            prisma.post.findMany({
                orderBy: {
                    createdAt: "desc"
                    // latest post first
                },
                skip,
                take: pageSize,
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                            image: true
                        }
                    },
                    comments: {
                        include: {
                            author: {
                                select: {
                                    id: true,
                                    name: true,
                                    username: true,
                                    image: true
                                }
                            }
                        },
                        orderBy: {
                            createdAt: "desc"
                        },
                        take: 3 // Only load first 3 comments initially for performance
                    },
                    likes: {
                        select: {
                            userId: true
                        }
                    },
                    _count: {
                        select: {
                            comments: true,
                            likes: true
                        }
                    }
                }
            }),
            prisma.post.count()
        ]);
        
        return posts
    } catch (error) {
        console.log("Error in getPosts", error);
        throw new Error("Failed to fetch posts")
    }
}

// Get more comments for a specific post (for "load more" functionality)
export async function getPostComments(postId: string, page: number = 1, pageSize: number = 10) {
    try {
        const skip = (page - 1) * pageSize;
        
        const comments = await prisma.comment.findMany({
            where: { postId },
            orderBy: { createdAt: "desc" },
            skip,
            take: pageSize,
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true
                    }
                }
            }
        });
        
        return comments;
    } catch (error) {
        console.log("Error in getPostComments", error);
        throw new Error("Failed to fetch comments");
    }
}

export async function toggleLike(postId: string) {
    try {
        const userId = await getDbUserId();

        if (!userId) return;

        const existingLike = await prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId
                }
            }
        })

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true }
        })

        if (!post) throw new Error("Post not found")

        // if (post.authorId === userId) throw new Error("You cannot like your own post")

        if (existingLike) {
            // unlike
            await prisma.like.delete({
                where: {
                    userId_postId: {
                        userId,
                        postId
                    }
                }
            })
        } else {
            // like
            await prisma.$transaction([
                prisma.like.create({
                    data: {
                        userId,
                        postId
                    }
                }),

                ...(post.authorId !== userId ? [
                    prisma.notification.create({
                        data: {
                            type: "LIKE",
                            userId: post.authorId,
                            creatorId : userId,
                            postId
                        }
                    })
                ] : [])
            ])
        }

        revalidatePath("/")
        return { success: true }
    } catch (error) {
        console.log("[TOGGLE_LIKE_ERROR]", error);
        return { success: false, error: "Failed to toggle like" }
    }
}

export async function deletePost(postId: string) {
    try {
        const userId = await getDbUserId();

        if (!userId) return;

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true, imagePublicId: true }
        })

        if (!post) throw new Error("Post not found")
        if (post.authorId !== userId) throw new Error("You cannot delete this post")
         
        // delete image from cloudinary
        if (post.imagePublicId) {
            await cloudinary.uploader.destroy(post.imagePublicId)
        }
    
        // delete post
        await prisma.post.delete({
            where: { id: postId }
        })

        revalidatePath("/")
        return { success: true }
    } catch (error) {
        console.log("[DELETE_POST_ERROR]", error);
        return { success: false, error: "Failed to delete post" }
    }
}

export async function editPost(postId: string, content: string, imageData?: string | null, gifUrl?: string | null) {
    try {
        const userId = await getDbUserId();
        if (!userId) return { success: false, error: "Not authenticated" };

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true, imagePublicId: true }
        });

        if (!post) throw new Error("Post not found");
        if (post.authorId !== userId) throw new Error("You cannot edit this post");

        let uploadedImageUrl = null;
        let uploadedImagePublicId = null;

        // If new imageData is provided, upload new image and delete old image
        if (imageData) {
            // Upload new image
            const uploadResult = await cloudinary.uploader.upload(imageData, {
                folder: "twitter_clone_posts",
            });
            uploadedImageUrl = uploadResult.secure_url;
            uploadedImagePublicId = uploadResult.public_id;

            // Delete old image if exists
            if (post.imagePublicId) {
                await cloudinary.uploader.destroy(post.imagePublicId);
            }
        } else {
            // If no new image provided, keep old image info
            uploadedImageUrl = undefined;
            uploadedImagePublicId = undefined;
        }

        // Update post in DB
        const updatedPost = await prisma.post.update({
            where: { id: postId },
            data: {
                content,
                ...(uploadedImageUrl !== undefined ? { image: uploadedImageUrl } : {}),
                ...(uploadedImagePublicId !== undefined ? { imagePublicId: uploadedImagePublicId } : {})
            }
        });

        revalidatePath("/");
        return { success: true, post: updatedPost };
    } catch (error) {
        console.log("[EDIT_POST_ERROR]", error);
        return { success: false, error: "Failed to edit post" };
    }
}

export async function createComment(postId:string, content: string) {
    try {
        const userId = await getDbUserId();
        if (!userId) return;
        if (!content) throw new Error("Comment cannot be empty")
        
        // check if post exists
        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true }
        })

        if (!post) throw new Error("Post not found")
        
        const [comment] = await prisma.$transaction(async (tx) => {
            // create first comment
            const newComment = await tx.comment.create({
                data: {
                    authorId: userId,
                    postId,
                    content
                }
            })

            // create notification
            if (post.authorId !== userId) {
                await tx.notification.create({
                    data: {
                        type: "COMMENT",
                        userId: post.authorId,
                        creatorId: userId,
                        postId,
                        commentId: newComment.id
                    }
                })
            }

            return [newComment]
        })
        
        revalidatePath("/")
        return { success: true, comment }
    } catch (error) {
        console.log("[CREATE_COMMENT_ERROR]", error);
        return { success: false, error: "Failed to create comment" }
    }
}


export async function  editComment(commentId: string, content: string) {
    try {
        const userId = await getDbUserId();
        if (!userId) return { success: false, error: "Not authenticated" };
        if (!content) throw new Error("Comment cannot be empty");

        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
            select: { authorId: true }
        });

        if (!comment) throw new Error("Comment not found");
        if (comment.authorId !== userId) throw new Error("You cannot edit this comment");

        const updatedComment = await prisma.comment.update({
            where: { id: commentId },
            data: { content }
        });

        revalidatePath("/");
        return { success: true, comment: updatedComment };
    } catch (error) {
        console.log("[EDIT_COMMENT_ERROR]", error);
        return { success: false, error: "Failed to edit comment" };
    }
}

export async function deleteComment(commentId: string) {
    try {
        const userId = await getDbUserId();
        if (!userId) return { success: false, error: "Not authenticated" };

        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
            select: { authorId: true }
        });

        if (!comment) throw new Error("Comment not found");
        if (comment.authorId !== userId) throw new Error("You cannot delete this comment");

        await prisma.comment.delete({
            where: { id: commentId }
        });

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.log("[DELETE_COMMENT_ERROR]", error);
        return { success: false, error: "Failed to delete comment" };
    }
}
