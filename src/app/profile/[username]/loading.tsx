import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileTextIcon, HeartIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoadingProfilePage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      {/* ProfilePageClient skeleton */}
      <div className="lg:col-span-6">
        <Card className="bg-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <Skeleton className="w-24 h-24 rounded-full" />
              <Skeleton className="w-48 h-6" />
              <Skeleton className="w-32 h-4" />
              <Skeleton className="w-[80%] h-12 mt-4" />

              <div className="flex justify-center gap-8 mt-6 text-center">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="flex flex-col items-center space-y-2">
                    <Skeleton className="w-12 h-6" />
                    <Skeleton className="w-16 h-4" />
                  </div>
                ))}
              </div>

              <Skeleton className="w-full h-10 mt-6" />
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
                {[...Array(3)].map((_, index) => (
                  <Skeleton key={index} className="w-full h-32 rounded-lg" />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="likes">
              <div className="space-y-6">
                {[...Array(3)].map((_, index) => (
                  <Skeleton key={index} className="w-full h-32 rounded-lg" />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* WhoToFollow skeleton */}
      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <Card className="bg-card">
          <CardContent className="p-4 space-y-4">
            <Skeleton className="w-32 h-6" />
            {[...Array(3)].map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-16 h-4" />
                </div>
                <Skeleton className="w-20 h-8" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}