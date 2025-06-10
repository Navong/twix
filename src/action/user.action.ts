"use server"

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "../lib/prisma";
import { revalidatePath } from "next/cache";
export async function syncUser() {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) return;

        const existingUser = await prisma.user.findUnique({
            where: {
                clerkId: user.id
            }
        })

        if (existingUser) return existingUser

        const dbUser = await prisma.user.create({
            data: {
                clerkId: user.id,
                name: `${user.firstName || ""} ${user.lastName || ""}`,
                username: user.username ?? user.emailAddresses[0].emailAddress.split("@")[0],
                email: user.emailAddresses[0].emailAddress,
                image: user.imageUrl,
            }
        })

        return dbUser
    } catch (error) {
        console.log("[SYNC_USER_ERROR]", error);
    }
}

export async function getUserByClerkId(clientId: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                clerkId: clientId
            },
            include: {
                _count: {
                    select: {
                        followers: true,
                        following: true,
                        likes: true,
                        posts: true,
                    }
                }
            }
        })
        return user
    } catch (error) {
        console.log("[GET_USER_BY_CLERK_ID_ERROR]", error);
    }
}

export async function getDbUserId() {
    const { userId: clerkId } = await auth();
    if (!clerkId) return;

    const user = await getUserByClerkId(clerkId);

    if (!user) return null;

    return user.id
}


export async function getRandomUsers() {
    try {
        const userId = await getDbUserId();

        if (!userId) return [];

        // get 3 random users exclude the current user && users that the current user is following
        const randomUsers = await prisma.user.findMany({
            where: {
                AND: [
                    { NOT: { id: userId } },
                    {
                        NOT: {
                            followers: {
                                some: {
                                    followerId: userId
                                }
                            }
                        }
                    }
                ]
            },
            select: {
                id: true,
                name: true,
                username: true,
                image: true,
                _count: {
                    select: {
                        followers: true,
                    }
                }
            },
            take: 3
        })

        return randomUsers

    } catch (error) {
        console.log("[GET_RANDOM_USERS_ERROR]", error);
        return []
    }
}

export async function toggleFollow(targetUserId: string) {
    try {
        const userId = await getDbUserId();

        if (!userId) return;

        if (userId === targetUserId) return;

        const existingFollow = await prisma.follows.findUnique({
            where: {
                followerId_followingId: {
                    followerId: userId,
                    followingId: targetUserId
                }
            }
        })

        if (existingFollow) {
            // unfollow
            await prisma.follows.delete({
                where: {
                    followerId_followingId: {
                        followerId: userId,
                        followingId: targetUserId
                    }
                }
            })
        } else {
            // follow
            await prisma.$transaction([
                prisma.follows.create({
                    data: {
                        followerId: userId,
                        followingId: targetUserId
                    }
                }),

                prisma.notification.create({
                    data: {
                        type: "FOLLOW",
                        userId: targetUserId, // user being followed
                        creatorId: userId // user following
                    }
                })
            ])
        }

        revalidatePath('/')
        revalidatePath(`/profile/${targetUserId}`)
        return { success: true }

    } catch (error) {
        console.log("[TOGGLE_FOLLOW_ERROR]", error);
        return { success: false, error: "Failed to toggle follow" }
    }
}