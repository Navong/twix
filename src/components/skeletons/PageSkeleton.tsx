import PostCardSkeleton from "@/components/skeletons/PostCardSkeleton";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function PageSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      {/* Main Feed */}
      <div className="lg:col-span-6 space-y-6">
        {/* CreatePost Skeleton */}
        <div className="border rounded-lg p-4 animate-pulse space-y-4">
          <div className="flex space-x-4">
            <div className="w-10 h-10 bg-muted rounded-full" />
            <div className="flex-1">
              <div className="h-20 bg-muted rounded" />
            </div>
          </div>
          <div className="flex justify-between pt-2">
            <div className="space-x-2 flex">
              <div className="w-20 h-8 bg-muted rounded" />
              <div className="w-20 h-8 bg-muted rounded" />
            </div>
            <div className="w-24 h-9 bg-muted rounded" />
          </div>
        </div>

        {/* Post Feed Skeletons */}
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>

      {/* Who To Follow */}
      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <Card>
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
      </div>
    </div>
  );
}