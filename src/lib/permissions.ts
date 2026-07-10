import { CurrentUser } from "@/hooks/use-current-user";

export type ResourceType = "project" | "goal" | "session" | "action_item" | "client" | "file";
export type ActionType = "read" | "write" | "delete" | "manage" | "download";
export type VisibilityScope =
  "PRIVATE" | "COACH_ONLY" | "PROJECT_TEAM" | "PROJECT_MEMBER" | "HR_VISIBLE" | "PUBLIC";

export interface PermissionContext {
  projectId?: string;
  isProjectMember?: boolean;
  memberRole?: "pm" | "coach" | "coachee";
  isResourceOwner?: boolean;
  visibilityScope?: VisibilityScope;
  isAssignedCoach?: boolean; // resource owner의 지정 코치 여부
}

/**
 * 역할, 컨텍스트, 공개 범위(visibility_scope)를 기반으로 권한 확인
 */
export function hasPermission(
  user: CurrentUser | null | undefined,
  resource: ResourceType,
  action: ActionType,
  context?: PermissionContext,
): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;

  const { isProjectMember, memberRole, isResourceOwner, visibilityScope, isAssignedCoach } =
    context || {};

  // 1. Resource Owner는 대부분 자신의 리소스에 접근 가능
  if (isResourceOwner && action === "read") return true;

  // 2. 가시성 범위(Visibility Scope) 기반 검사 (읽기/다운로드 권한)
  if ((action === "read" || action === "download") && visibilityScope) {
    if (user.isPm) return true; // PM은 기본적으로 모든 리소스 열람 가능

    switch (visibilityScope) {
      case "PRIVATE":
        return !!isResourceOwner;
      case "COACH_ONLY":
        return !!isResourceOwner || !!isAssignedCoach;
      case "PROJECT_TEAM":
        return !!isResourceOwner || (memberRole === "coach" && !!isAssignedCoach);
      case "PROJECT_MEMBER":
        return !!isProjectMember;
      case "HR_VISIBLE":
        return !!isProjectMember || user.isClientHr;
      case "PUBLIC":
        return true;
    }
  }

  // 3. 리소스별 기본 CRUD 로직
  switch (resource) {
    case "project":
      if (action === "read") return user.isPm || !!isProjectMember || user.isClientHr;
      if (action === "write" || action === "manage" || action === "delete") return user.isPm;
      break;

    case "goal":
      if (action === "read") return user.isPm || !!isProjectMember || user.isClientHr;
      if (action === "write")
        return user.isPm || memberRole === "coachee" || memberRole === "coach";
      if (action === "delete") return user.isPm || isResourceOwner;
      break;

    case "session":
      if (action === "read") return user.isPm || !!isProjectMember || user.isClientHr;
      if (action === "write")
        return (
          user.isPm || memberRole === "coach" || (memberRole === "coachee" && !!isResourceOwner)
        );
      break;

    case "client":
      if (action === "read") return true;
      if (action === "write" || action === "manage") return user.isPm;
      break;

    case "file":
      if (action === "read" || action === "download") return user.isPm || !!isProjectMember;
      if (action === "write" || action === "delete") return user.isPm || isResourceOwner;
      break;
  }

  return false;
}
