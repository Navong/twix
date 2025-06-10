import { currentUser } from "@clerk/nextjs/server";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { getUserByClerkId, syncUser } from "@/action/user.action";
import Link from "next/link";
import { Avatar, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { LinkIcon, MapPinIcon } from "lucide-react";

// Retry fetching user data up to 3 times with a 1-second delay between retries
async function retryGetUser(clerkId: string, retries = 3, delay = 1000): Promise<any | null> {
  for (let attempt = 0; attempt < retries; attempt++) {
    const user = await getUserByClerkId(clerkId);
    if (user) return user;
    await new Promise((res) => setTimeout(res, delay));
  }
  return null;
}

async function Sidebar() {
  const authUser = await currentUser();
  if (!authUser) return <UnAuthenticatedSidebar />;


  const [user] = await Promise.all([
    retryGetUser(authUser.id),
    syncUser()
  ]);

  if (!user) {
    return (
      <div className="sticky top-20">
        <Card>
          <CardContent className="pt-6 space-y-4 animate-pulse">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-gray-300 rounded-full" />
              <div className="mt-4 w-32 h-4 bg-gray-300 rounded" />
              <div className="w-24 h-3 bg-gray-200 rounded" />
              <div className="mt-4 w-full h-3 bg-gray-100 rounded" />
              <div className="mt-2 w-full h-3 bg-gray-100 rounded" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="sticky top-20">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <Link
              href={`/profile/${user.username}`}
              className="flex flex-col items-center justify-center"
            >
              <Avatar className="w-20 h-20 border-2 ">
                <AvatarImage src={user.image || "/avatar.png"} />
              </Avatar>

              <div className="mt-4 space-y-1">
                <h3 className="font-semibold">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{user.username}</p>
              </div>
            </Link>

            {user.bio && <p className="mt-3 text-sm text-muted-foreground">{user.bio}</p>}

            <div className="w-full">
              <Separator className="my-4" />
              <div className="flex justify-between">
                <div>
                  <p className="font-medium">{user._count.following}</p>
                  <p className="text-xs text-muted-foreground">Following</p>
                </div>
                <Separator orientation="vertical" />
                <div>
                  <p className="font-medium">{user._count.followers}</p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
              </div>
              <Separator className="my-4" />
            </div>

            <div className="w-full space-y-2 text-sm">
              <div className="flex items-center text-muted-foreground">
                <MapPinIcon className="w-4 h-4 mr-2" />
                {user.location || "No location"}
              </div>
              <div className="flex items-center text-muted-foreground">
                <LinkIcon className="w-4 h-4 mr-2 shrink-0" />
                {user.website ? (
                  <a href={`${user.website}`} className="hover:underline truncate" target="_blank">
                    {user.website}
                  </a>
                ) : (
                  "No website"
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Sidebar;

const UnAuthenticatedSidebar = () => (
  <div className="sticky top-20">
    <Card className="border-muted shadow-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-bold">Welcome to Twix!</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <p className="text-sm text-muted-foreground text-center max-w-xs">
          Sign in or create an account to follow others, post updates, and personalize your feed.
        </p>
        <SignInButton
          mode="modal">
          <Button className="w-40" variant="secondary">
            Sign In
          </Button>
        </SignInButton>
        <span className="text-xs text-muted-foreground">or</span>
        <SignUpButton mode="modal">
          <Button className="w-40" variant="default">
            Create Account
          </Button>
        </SignUpButton>
      </CardContent>
    </Card>
  </div>
);
