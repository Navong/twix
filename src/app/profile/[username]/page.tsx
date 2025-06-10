import { getProfileByUsername, getUserLikedPosts, getUserPosts, isFollowing } from '@/action/profile.action'
import ProfilePageClient from '@/components/ProfilePageClient';
import WhoToFollow from '@/components/WhoToFollow';
import { notFound } from 'next/navigation';
import React from 'react'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
    const user = await getProfileByUsername((await params).username);
    if (!user) return;
    return {
        title: `${user.name ?? user.username}`,
        description: user.bio || `Check out ${user.username}'s profile.`,
    }

}

async function ProfilePageServer({ params }: { params: Promise<{ username: string }> }) {
    const user = await getProfileByUsername((await params).username);
    if (!user) return notFound();

    const [posts, likedPosts, isCurrentUserFollowing] = await Promise.all([
        getUserPosts(user.id),
        getUserLikedPosts(user.id),
        isFollowing(user.id)
    ])

    return (
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            <div className='lg:col-span-6'>
                <ProfilePageClient
                    user={user}
                    posts={posts}
                    likedPosts={likedPosts}
                    isFollowing={isCurrentUserFollowing}
                />
            </div>
            <div className="hidden lg:block lg:col-span-4 sticky top-20">
                <WhoToFollow />
            </div>
        </div>

    )
}

export default ProfilePageServer