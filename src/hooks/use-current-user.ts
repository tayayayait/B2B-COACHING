import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "admin" | "pm" | "coach" | "client_hr" | "coachee";

export interface CurrentUser {
  id: string;
  email?: string;
  profile: {
    full_name: string | null;
    phone: string | null;
    bio: string | null;
    account_status: string;
    locale: string;
  } | null;
  roles: AppRole[];
  isAdmin: boolean;
  isPm: boolean;
  isCoach: boolean;
  isClientHr: boolean;
  isCoachee: boolean;
  primaryRole: AppRole;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<CurrentUser | null> => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        return {
          id: "mock-admin-id",
          email: "admin@coach.os",
          profile: {
            full_name: "도안 확인용 관리자",
            phone: null,
            bio: null,
            account_status: "active",
            locale: "ko-KR",
          },
          roles: ["admin", "pm", "coach", "client_hr", "coachee"],
          primaryRole: "admin",
          isAdmin: true,
          isPm: true,
          isCoach: true,
          isClientHr: true,
          isCoachee: true,
        };
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      // 1. 프로필 가져오기
      const profileRes = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      // 2. 새로운 테넌트 기반 멤버십에서 역할 가져오기
      const membershipRes = await supabase
        .from("user_memberships")
        .select("roles, organization_id")
        .eq("user_id", user.id)
        .eq("status", "ACTIVE");

      let roles: AppRole[] = [];
      if (membershipRes.data && membershipRes.data.length > 0) {
        // 여러 조직에 속해 있을 경우 모든 역할을 합집합으로 처리하거나, 현재 접속 중인 조직 기준으로 분리해야 하지만
        // 현재는 전체 권한을 합치는 방식으로 구현
        const allRoles = membershipRes.data.flatMap((m) => m.roles);
        roles = Array.from(new Set(allRoles)) as AppRole[];
      }

      if (roles.length === 0) {
        roles = ["coachee"];
      }

      // 우선순위에 따른 주 역할 결정
      let primaryRole: AppRole = "coachee";
      if (roles.includes("admin")) primaryRole = "admin";
      else if (roles.includes("pm")) primaryRole = "pm";
      else if (roles.includes("coach")) primaryRole = "coach";
      else if (roles.includes("client_hr")) primaryRole = "client_hr";

      return {
        id: user.id,
        email: user.email,
        profile: profileRes.data,
        roles,
        primaryRole,
        isAdmin: roles.includes("admin"),
        isPm: roles.includes("pm"),
        isCoach: roles.includes("coach"),
        isClientHr: roles.includes("client_hr"),
        isCoachee: roles.includes("coachee"),
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
