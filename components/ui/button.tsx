import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "secondary"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E6A8] disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-[#00E6A8] text-[#0A0B10] hover:bg-[#00D49A]": variant === "default",
            "border border-[#4F5D75] bg-transparent hover:border-[#00E6A8]": variant === "outline",
            "hover:bg-[#11141A]": variant === "ghost",
            "bg-[#4F5D75] text-[#E6EEF3] hover:bg-[#5A6B85]": variant === "secondary",
            "h-10 px-4 py-2": size === "default",
            "h-9 px-3": size === "sm",
            "h-11 px-8": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }

