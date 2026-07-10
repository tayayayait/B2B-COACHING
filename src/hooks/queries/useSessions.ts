import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type SessionRow = Database["public"]["Tables"]["sessions"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export type SessionWithProfiles = SessionRow & {
  coachee?: Pick<ProfileRow, "full_name"> | null;
  coach?: Pick<ProfileRow, "full_name"> | null;
};

export const useSessions = (projectId: string) => {
  return useQuery({
    queryKey: ["sessions", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .eq("project_id", projectId)
        .order("session_number", { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) return [];

      const userIds = new Set<string>();
      data.forEach((d) => {
        if (d.coachee_id) userIds.add(d.coachee_id);
        if (d.coach_id) userIds.add(d.coach_id);
      });

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", Array.from(userIds));

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map((p) => [p.id, p]));

      return data.map((d) => ({
        ...d,
        coachee: d.coachee_id ? profileMap.get(d.coachee_id) : null,
        coach: d.coach_id ? profileMap.get(d.coach_id) : null,
      })) as SessionWithProfiles[];
    },
    enabled: !!projectId,
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      project_id: string;
      coachee_id: string;
      coach_id?: string;
      session_number: number;
      scheduled_at?: string;
      duration_minutes?: number;
      agenda?: string;
    }) => {
      const { data, error } = await supabase
        .from("sessions")
        .insert({
          project_id: params.project_id,
          coachee_id: params.coachee_id,
          coach_id: params.coach_id,
          session_number: params.session_number,
          scheduled_at: params.scheduled_at,
          duration_minutes: params.duration_minutes || 60,
          agenda: params.agenda,
          status: "SCHEDULED",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sessions", variables.project_id] });
    },
  });
};

export const useUpdateSessionStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      project_id: string;
      status: Database["public"]["Enums"]["session_status"];
    }) => {
      const { data, error } = await supabase
        .from("sessions")
        .update({ status: params.status })
        .eq("id", params.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sessions", variables.project_id] });
    },
  });
};
