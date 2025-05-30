"use server"

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "../lib/prisma";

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