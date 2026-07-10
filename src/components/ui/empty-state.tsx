import * as React from "react";
import { FolderKanban, Search, Lock, LucideIcon, FileX2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type EmptyStateType = "initial" | "filter" | "permission" | "notFound";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: EmptyStateType;
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: LucideIcon;
}

const defaultIcons: Record<EmptyStateType, LucideIcon> = {
  initial: FolderKanban,
  filter: Search,
  permission: Lock,
  notFound: FileX2,
};

export function EmptyState({
  type = "initial",
  icon: CustomIcon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon: ActionIcon,
  className,
  ...props
}: EmptyStateProps) {
  const Icon = CustomIcon || defaultIcons[type];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center rounded-lg border border-dashed border-border bg-muted/30",
        className,
      )}
      {...props}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground mb-4">
        <Icon className="h-8 w-8 opacity-80" />
      </div>
      <h3 className="heading-3 mb-2">{title}</h3>
      {description && (
        <p className="body-md text-muted-foreground max-w-[400px] mb-6 balance">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-2">
          {ActionIcon && <ActionIcon className="mr-2 h-4 w-4" />}
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
