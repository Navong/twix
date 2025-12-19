import { Suspense } from "react";
import { getPosts } from "@/action/post.action";
import { getDbUserId } from "@/action/user.action";
import CreatePost from "@/components/CreatePost";
import PostCard from "@/components/PostCard";
import WhoToFollow from "@/components/WhoToFollow";
import PostCardSkeleton from "@/components/skeletons/PostCardSkeleton";
import { currentUser } from "@clerk/nextjs/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Separate async component for posts feed to enable streaming
async function PostsFeed({ dbUserId }: { dbUserId: string | null | undefined }) {
  const posts = await getPosts();
  
  if (posts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No posts yet. Be the first to share something!
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} dbUserId={dbUserId ?? null} />
      ))}
    </div>
  );
}

// Loading skeleton for posts
function PostsFeedSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  );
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

export default async function Home() {
  // Only fetch user and dbUserId initially, posts will stream in
  const [user, dbUserId] = await Promise.all([
    currentUser(),
    getDbUserId()
  ]);
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        {user ? <CreatePost /> : null}

        {/* Suspense boundary for posts - allows streaming */}
        <Suspense fallback={<PostsFeedSkeleton />}>
          <PostsFeed dbUserId={dbUserId} />
        </Suspense>
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        {/* Suspense boundary for WhoToFollow - allows independent loading */}
        <Suspense fallback={<WhoToFollowSkeleton />}>
          <WhoToFollow />
        </Suspense>
      </div>
    </div>
  );
}
