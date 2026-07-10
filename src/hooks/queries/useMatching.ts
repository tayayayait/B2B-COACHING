import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type CoachAssignmentRow = Database["public"]["Tables"]["coach_assignments"]["Row"];

export type AssignmentWithProfiles = CoachAssignmentRow & {
  coachee?: Pick<ProfileRow, "full_name" | "email"> | null;
  coach?: Pick<ProfileRow, "full_name" | "email"> | null;
};

// 1. Get assignments by project ID
export const useAssignments = (projectId: string) => {
  return useQuery({
    queryKey: ["coach_assignments", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coach_assignments")
        .select(
          `
          *
        `,
        )
        .eq("project_id", projectId);

      if (error) throw error;

      // We need to fetch profiles for coachee and coach.
      // Supabase auto-generated types might not resolve auth.users -> profiles directly in a single query easily if foreign key is auth.users.
      // Let's fetch profiles separately if data exists.
      if (!data || data.length === 0) return [];

      const userIds = new Set<string>();
      data.forEach((d) => {
        userIds.add(d.coachee_member_id);
        userIds.add(d.coach_member_id);
      });

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", Array.from(userIds));

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map((p) => [p.id, p]));

      return data.map((d) => ({
        ...d,
        coachee: profileMap.get(d.coachee_member_id),
        coach: profileMap.get(d.coach_member_id),
      })) as AssignmentWithProfiles[];
    },
    enabled: !!projectId,
  });
};

// 2. Create Assignment
export const useCreateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      projectId: string;
      coacheeId: string;
      coachId: string;
      isPrimary?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("coach_assignments")
        .insert({
          project_id: params.projectId,
          coachee_member_id: params.coacheeId,
          coach_member_id: params.coachId,
          is_primary: params.isPrimary !== undefined ? params.isPrimary : true,
          status: "MATCHED",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["coach_assignments", variables.projectId] });
    },
  });
};

// 3. Update Assignment Status
export const useUpdateAssignmentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; projectId: string; status: string }) => {
      const { data, error } = await supabase
        .from("coach_assignments")
        .update({ status: params.status })
        .eq("id", params.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["coach_assignments", variables.projectId] });
    },
  });
};

// 4. Delete Assignment
export const useDeleteAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; projectId: string }) => {
      const { error } = await supabase.from("coach_assignments").delete().eq("id", params.id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["coach_assignments", variables.projectId] });
    },
  });
};
