import { Suspense } from 'react';
import { getProfileByUsername, getUserLikedPosts, getUserPosts, isFollowing } from '@/action/profile.action'
import ProfilePageClient from '@/components/ProfilePageClient';
import WhoToFollow from '@/components/WhoToFollow';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
    const user = await getProfileByUsername((await params).username);
    if (!user) return;
    return {
        title: `${user.name ?? user.username}`,
        description: user.bio || `Check out ${user.username}'s profile.`,
    }
}

// Loading skeleton for WhoToFollow
function WhoToFollowSkeleton() {
    return (
        <Card className="sticky top-20">
            <CardHeader>
                <CardTitle className="h-6 bg-muted rounded w-1/3 animate-pulse" />
            </CardHeader>
            <CardContent className="space-y-4 animate-pulse">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-full bg-muted" />
                            <div className="space-y-1">
                                <div className="w-20 h-3 bg-muted rounded" />
                                <div className="w-16 h-3 bg-muted rounded" />
                            </div>
                        </div>
                        <div className="w-16 h-8 bg-muted rounded" />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

async function ProfilePageServer({ params }: { params: Promise<{ username: string }> }) {
    const user = await getProfileByUsername((await params).username);
    if (!user) return notFound();

    // Fetch all data in parallel for better performance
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
                <Suspense fallback={<WhoToFollowSkeleton />}>
                    <WhoToFollow />
                </Suspense>
            </div>
        </div>
    )
}

export default ProfilePageServer