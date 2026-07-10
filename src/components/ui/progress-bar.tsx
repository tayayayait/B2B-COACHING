import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface ProgressBarProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  value?: number;
  showValue?: boolean;
  thickness?: "sm" | "md";
}

const ProgressBar = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressBarProps
>(({ className, value, showValue = true, thickness = "md", ...props }, ref) => {
  const isCompleted = value === 100;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span
          className="text-sm font-medium text-muted-foreground opacity-0 select-none hidden"
          aria-hidden="true"
        >
          Progress
        </span>
        {showValue && (
          <div className="flex items-center gap-1.5 ml-auto">
            <span
              className={cn(
                "text-xs font-semibold tabular-nums",
                isCompleted ? "text-success" : "text-foreground",
              )}
            >
              {value}%
            </span>
            {isCompleted && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
          </div>
        )}
      </div>
      <ProgressPrimitive.Root
        ref={ref}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-secondary",
          thickness === "sm" ? "h-2" : "h-3",
          className,
        )}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full w-full flex-1 transition-all duration-500 ease-in-out",
            isCompleted ? "bg-success" : "bg-primary",
          )}
          style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
});
ProgressBar.displayName = "ProgressBar";

export { ProgressBar };
