"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { getDbUserId } from "./user.action";
import { get } from "http";

export async function getProfileByUsername(username: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                username
            },
            select: {
                id: true,
                name: true,
                username: true,
                bio: true,
                image: true,
                location: true,
                website: true,
                createdAt: true,
                _count: {
                    select: {
                        followers: true,
                        following: true,
                        posts: true,
                    },
                },
            },
        })

        return user
    } catch (error) {
        console.log("[GET_PROFILE_BY_USERNAME_ERROR]", error);
        throw new Error("Failed to get profile")
    }
}
export async function getUserPosts(userId: string) {
    try {
        const posts = await prisma.post.findMany({
            where: {
                authorId: userId
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: "asc",
                    },
                },
                likes: {
                    select: {
                        userId: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc"
            }
        })
        return posts
    } catch (error) {
        console.log("[GET_USER_POSTS_ERROR]", error);
        throw new Error("Failed to get user posts")
    }
}
export async function updateProfile(formData: FormData) {
    try {
        const userId = await getDbUserId();
        if (!userId) throw new Error("Unauthorized");

        const name = formData.get("name") as string;
        const bio = formData.get("bio") as string;
        const location = formData.get("location") as string;
        const website = formData.get("website") as string;

        const user = await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                name,
                bio,
                location,
                website
            }
        })
        revalidatePath("/profile")
        return { success: true, user }
    } catch (error) {
        console.log("[UPDATE_PROFILE_ERROR]", error);
        return { success: false, error: "Failed to update profile" }
    }
}
export async function isFollowing(userId: string) {
    try {
        const currentUserId = await getDbUserId();
        if (!currentUserId) return false;

        const follow = await prisma.follows.findUnique({
            where: {
                followerId_followingId: {
                    followerId: currentUserId,
                    followingId: userId
                }
            }
        });

        return !!follow //convert object to boolean
    } catch (error) {
        console.log("[IS_FOLLOWING_ERROR]", error);
        return false
    }
}
export async function getUserLikedPosts(userId: string) {
    try {
        const likedPosts = await prisma.post.findMany({
            where: {
                likes: {
                    some: {
                        userId
                    }
                }
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: "asc",
                    },
                },
                likes: {
                    select: {
                        userId: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return likedPosts
    } catch (error) {
        console.error("[GET_USER_LIKED_POSTS_ERROR]", error);
        throw new Error("Failed to get user liked posts")
    }
}