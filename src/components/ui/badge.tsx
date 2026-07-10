import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-sm border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        // Business Status Badges
        info: "border-transparent bg-[#EFF8FF] text-[#175CD3] hover:bg-[#EFF8FF]/80",
        success: "border-transparent bg-[#ECFDF3] text-[#067647] hover:bg-[#ECFDF3]/80",
        warning: "border-transparent bg-[#FFFAEB] text-[#B54708] hover:bg-[#FFFAEB]/80",
        error: "border-transparent bg-[#FEF3F2] text-[#B42318] hover:bg-[#FEF3F2]/80",
        neutral: "border-transparent bg-[#F2F4F7] text-[#475467] hover:bg-[#F2F4F7]/80",
      },
      size: {
        default: "h-6 px-2.5",
        sm: "h-5 px-2 text-[11px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { Badge, badgeVariants };
