import { getDbUserId, getRandomUsers } from '@/action/user.action'
import { currentUser } from '@clerk/nextjs/server';
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Link from 'next/link';
import { Avatar, AvatarImage } from './ui/avatar';
import FollowButton from './FollowButton';

async function WhoToFollow() {
    // const user = await currentUser();
    const users = await getRandomUsers();

    return (
        <Card className="sticky top-20">
            <CardHeader>
                <CardTitle>Who to Follow</CardTitle>
            </CardHeader>
            <CardContent>
                {users.length === 0 ? (
                    <p className="text-sm text-muted-foreground">You're all caught up! No more suggestions for now.</p>
                ) : (
                    <div className="space-y-4">
                        {users.map((user) => (
                            <div key={user.id} className="flex gap-2 items-center justify-between ">
                                <div className="flex items-center gap-1">
                                    <Link href={`/profile/${user.username}`}>
                                        <Avatar>
                                            <AvatarImage src={user.image ?? "/avatar.png"} />
                                        </Avatar>
                                    </Link>
                                    <div className="text-xs">
                                        <Link href={`/profile/${user.username}`} className="font-medium cursor-pointer">
                                            {user.name}
                                        </Link>
                                        <p className="text-muted-foreground">@{user.username}</p>
                                        <p className="text-muted-foreground">{user._count.followers} followers</p>
                                    </div>
                                </div>
                                <FollowButton userId={user.id} />
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default WhoToFollow