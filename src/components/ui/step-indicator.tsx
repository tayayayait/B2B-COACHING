import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  className?: string;
}

export function StepIndicator({ steps, currentStep, className }: StepIndicatorProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <div className="flex justify-between items-end">
          <span className="text-sm font-semibold text-primary">{steps[currentStep - 1]}</span>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {currentStep} / {steps.length}
          </span>
        </div>
        <div className="flex gap-1 h-1.5 w-full">
          {steps.map((_, index) => (
            <div
              key={index}
              className={cn(
                "h-full flex-1 rounded-full transition-colors duration-300",
                index + 1 < currentStep
                  ? "bg-primary"
                  : index + 1 === currentStep
                    ? "bg-primary"
                    : "bg-secondary",
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center w-full", className)}>
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isCompleted = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;

        return (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center relative z-10 group">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-300",
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground"
                    : isCurrent
                      ? "border-primary bg-background text-primary"
                      : "border-muted-foreground/30 bg-background text-muted-foreground",
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : stepNum}
              </div>
              <span
                className={cn(
                  "absolute top-10 text-xs whitespace-nowrap font-medium transition-colors duration-300",
                  isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 mx-2 relative top-[-10px] z-0">
                <div className="h-0.5 w-full bg-secondary">
                  <div
                    className={cn(
                      "h-full bg-primary transition-all duration-500 ease-in-out",
                      isCompleted ? "w-full" : "w-0",
                    )}
                  />
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
