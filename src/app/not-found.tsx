import Link from 'next/link'
 
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Page Not Found</h2>
        <p className="text-sm text-muted-foreground">
          Sorry, we couldn’t find the page you’re looking for.
        </p>
      </div>
      <Link
        href="/"
        className="mt-6 inline-flex items-center px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition"
      >
        Return Home
      </Link>
    </div>
  )
}