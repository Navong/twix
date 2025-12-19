"use client"

import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { getProfileByUsername, getUserPosts, updateProfile } from '@/action/profile.action';
import { toggleFollow } from '@/action/user.action';
import { SignInButton, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { format } from "date-fns";

import { Card, CardContent } from './ui/card';
import { Avatar, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';

import { CalendarIcon, EditIcon, FileTextIcon, HeartIcon, LinkIcon, MapPinIcon } from 'lucide-react';
import PostCard from './PostCard';

type User = Awaited<ReturnType<typeof getProfileByUsername>>;
type Posts = Awaited<ReturnType<typeof getUserPosts>>;

interface ProfilePageClientProps {
    user: NonNullable<User>,
    posts: Posts,
    likedPosts: Posts,
    isFollowing: boolean
}

function ProfilePageClient({ user, posts, likedPosts, isFollowing: initialIsFollowing }: ProfilePageClientProps) {
    const { user: currentUser } = useUser();
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
    const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);

    useEffect(() => {
        setIsFollowing(initialIsFollowing);
    }, [initialIsFollowing]);


    const [editForm, setEditForm] = useState({
        name: user.name || "",
        bio: user.bio || "",
        location: user.location || "",
        website: user.website || "",
    });

    const handleFollow = useCallback(async () => {
        if (!currentUser || !currentUser.id) return;
        setIsUpdatingFollow(true);
        try {
            await toggleFollow(user.id);
            setIsFollowing(!isFollowing);
        } catch (error) {
            toast.error("Failed to follow");
        } finally {
            setIsUpdatingFollow(false);
        }
    }, [currentUser, user.id, isFollowing]);

    // Memoize formatted date
    const formattedDate = useMemo(() => 
        format(new Date(user.createdAt), "MMMM yyyy"), 
        [user.createdAt]
    );
    
    const handleEditSubmit = useCallback(async () => {
        try {
            const formData = new FormData();
            Object.entries(editForm).forEach(([key, value]) => {
                formData.append(key, value);
            });

            const result = await updateProfile(formData);

            if (result?.success) {
                toast.success("Profile updated successfully");
                setShowEditDialog(false);
            } else {
                toast.error(result.error || "Failed to update profile");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("An error occurred while updating profile");
        }
    }, [editForm]);

    // Memoize isOwnProfile check
    const isOwnProfile = useMemo(() =>
        currentUser?.username === user.username ||
        currentUser?.emailAddresses[0].emailAddress.split("@")[0] === user.username,
        [currentUser?.username, currentUser?.emailAddresses, user.username]
    );

    return (
        <div className="mx-auto">
            <Card className="bg-card">
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <Avatar className="w-24 h-24">
                            <AvatarImage src={user.image ?? "/avatar.png"} />
                        </Avatar>
                        <h1 className="text-2xl font-bold">{user.name ?? user.username}</h1>
                        <p className="text-muted-foreground">@{user.username}</p>
                        {user.bio && <p className="mt-2 text-sm max-w-prose">{user.bio}</p>}

                        <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm text-muted-foreground">
                            {user.location && (
                                <div className="flex items-center">
                                    <MapPinIcon className="size-4 mr-1" />
                                    {user.location}
                                </div>
                            )}
                            {user.website && (
                                <div className="flex items-center">
                                    <LinkIcon className="size-4 mr-1" />
                                    <a
                                        href={user.website.startsWith("http") ? user.website : `https://${user.website}`}
                                        className="hover:underline"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {user.website}
                                    </a>
                                </div>
                            )}
                            <div className="flex items-center">
                                <CalendarIcon className="size-4 mr-1" />
                                Joined {formattedDate}
                            </div>
                        </div>

                        <div className="flex justify-center gap-8 mt-6 text-center">
                            <div>
                                <div className="font-semibold">{user._count.following.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">Following</div>
                            </div>
                            <div>
                                <div className="font-semibold">{user._count.followers.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">Followers</div>
                            </div>
                            <div>
                                <div className="font-semibold">{user._count.posts.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">Posts</div>
                            </div>
                        </div>

                        <div className="w-full mt-6">
                            {!currentUser ? (
                                <SignInButton mode="modal">
                                    <Button className="w-full">Follow</Button>
                                </SignInButton>
                            ) : isOwnProfile ? (
                                <Button className="w-full" onClick={() => setShowEditDialog(true)}>
                                    <EditIcon className="size-4 mr-2" />
                                    Edit Profile
                                </Button>
                            ) : (
                                <Button
                                    className="w-full"
                                    onClick={handleFollow}
                                    disabled={isUpdatingFollow}
                                    variant={isFollowing ? "outline" : "default"}
                                >
                                    {isFollowing ? "Unfollow" : "Follow"}
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-8">
                <Tabs defaultValue="posts">
                    <TabsList className="flex w-full border-b mb-4">
                        <TabsTrigger value="posts" className="flex-1 text-center py-2 font-semibold">
                            <FileTextIcon className="size-4 mr-2" />
                            Posts
                        </TabsTrigger>
                        <TabsTrigger value="likes" className="flex-1 text-center py-2 font-semibold">
                            <HeartIcon className="size-4 mr-2" />
                            Likes
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="posts">
                        <div className="space-y-6">
                            {posts.length > 0 ? (
                                posts.map((post) => (
                                    <PostCard key={post.id} post={post} dbUserId={user.id} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">No posts yet</div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="likes">
                        <div className="space-y-6">
                            {likedPosts.length > 0 ? (
                                likedPosts.map((post) => (
                                    <PostCard key={post.id} post={post} dbUserId={user.id} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">No liked posts to show</div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                                name="name"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                placeholder="Your name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Bio</Label>
                            <Textarea
                                name="bio"
                                value={editForm.bio}
                                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                className="min-h-[100px]"
                                placeholder="Tell us about yourself"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Location</Label>
                            <Input
                                name="location"
                                value={editForm.location}
                                onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                                placeholder="Where are you based?"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Website</Label>
                            <Input
                                name="website"
                                value={editForm.website}
                                onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                                placeholder="Your personal website"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3">
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleEditSubmit}>Save Changes</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default memo(ProfilePageClient);