import React from "react";
import { Badge } from "@/components/ui/badge";

type StatusType =
  // Project Status
  | "DRAFT"
  | "SETUP"
  | "READY"
  | "IN_PROGRESS"
  | "PAUSED"
  | "REVIEWING"
  | "COMPLETED"
  | "ARCHIVED"
  | "CANCELLED"
  // Goal Status
  | "SUBMITTED"
  | "REVISION_REQUESTED"
  | "COACH_APPROVED"
  | "AGREED"
  | "CHANGE_REQUESTED"
  // Session Status
  | "SCHEDULED"
  | "NO_SHOW"
  // Action Item Status
  | "PENDING"
  | "DONE"
  | "DROPPED"
  // General Fallback
  | string;

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    variant:
      | "default"
      | "secondary"
      | "destructive"
      | "outline"
      | "info"
      | "success"
      | "warning"
      | "error"
      | "neutral";
  }
> = {
  // 중립
  DRAFT: { label: "준비", variant: "neutral" },
  ARCHIVED: { label: "보관", variant: "neutral" },
  PENDING: { label: "대기", variant: "neutral" },

  // 정보
  SETUP: { label: "초기 설정", variant: "info" },
  READY: { label: "진행 대기", variant: "info" },
  SCHEDULED: { label: "예정", variant: "info" },
  SUBMITTED: { label: "제출 완료", variant: "info" },

  // 성공 (진행/완료)
  IN_PROGRESS: { label: "진행 중", variant: "success" },
  COMPLETED: { label: "완료", variant: "success" },
  DONE: { label: "완료", variant: "success" },
  AGREED: { label: "합의 완료", variant: "success" },
  COACH_APPROVED: { label: "코치 승인", variant: "success" },

  // 경고
  PAUSED: { label: "일시 중지", variant: "warning" },
  REVIEWING: { label: "검토 중", variant: "warning" },
  REVISION_REQUESTED: { label: "수정 요청", variant: "warning" },
  CHANGE_REQUESTED: { label: "변경 요청", variant: "warning" },

  // 오류/취소
  CANCELLED: { label: "취소됨", variant: "error" },
  NO_SHOW: { label: "불참", variant: "error" },
  DROPPED: { label: "중단", variant: "error" },
};

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || { label: status, variant: "neutral" };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
