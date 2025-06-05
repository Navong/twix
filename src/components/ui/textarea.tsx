import * as React from "react"

import { cn } from "@/lib/utils"
import { Loader2Icon, SendIcon } from "lucide-react"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

function TextareaWithButton(
  { className, isCommenting = false, onSubmit, ...props }: React.ComponentProps<"textarea"> & { isCommenting?: boolean, onSubmit?: () => Promise<void> }
) {
  return (
    <div className="relative w-full">
      <textarea
        data-slot="textarea"
        value={props.value}
        onChange={props.onChange}
        className={cn(
          "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 pr-10 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        {...props}
      />
      <button
        type="button"
        disabled={!props.value?.toString().trim() || isCommenting}
        className="absolute bottom-2 right-2 p-1 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={onSubmit}
      >
        {isCommenting ? (
          <Loader2Icon className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <SendIcon className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  )
}

export { Textarea, TextareaWithButton }
