import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardStats {
  participantCount: number;
  coachCount: number;
  totalSessions: number;
  completedSessions: number;
  sessionCompletionRate: number;
  totalGoals: number;
  completedGoals: number;
  goalCompletionRate: number;
}

export const useDashboardStats = (projectId: string) => {
  return useQuery({
    queryKey: ["dashboard_stats", projectId],
    queryFn: async (): Promise<DashboardStats> => {
      // Fetch multiple resources in parallel
      const [membersRes, sessionsRes, goalsRes] = await Promise.all([
        supabase.from("project_members").select("role").eq("project_id", projectId),
        supabase.from("sessions").select("status").eq("project_id", projectId),
        supabase.from("goals").select("status").eq("project_id", projectId),
      ]);

      if (membersRes.error) throw membersRes.error;
      if (sessionsRes.error) throw sessionsRes.error;
      if (goalsRes.error) throw goalsRes.error;

      const members = membersRes.data || [];
      const sessions = sessionsRes.data || [];
      const goals = goalsRes.data || [];

      // Calculate members stats
      const participantCount = members.filter((m) => m.role === "coachee").length;
      const coachCount = members.filter((m) => m.role === "coach").length;

      // Calculate sessions stats
      const totalSessions = sessions.length;
      const completedSessions = sessions.filter((s) => s.status === "COMPLETED").length;
      const sessionCompletionRate =
        totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

      // Calculate goals stats
      const totalGoals = goals.length;
      const completedGoals = goals.filter((g) => g.status === "COMPLETED").length;
      const goalCompletionRate =
        totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

      return {
        participantCount,
        coachCount,
        totalSessions,
        completedSessions,
        sessionCompletionRate,
        totalGoals,
        completedGoals,
        goalCompletionRate,
      };
    },
    enabled: !!projectId,
  });
};
