import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ProjectMemberRow = Database["public"]["Tables"]["project_members"]["Row"];

export type ParticipantWithProfile = ProjectMemberRow & {
  profiles: Pick<ProfileRow, "full_name" | "email" | "phone" | "account_status"> | null;
};

// 1. Get participants by project ID
export const useParticipants = (projectId: string) => {
  return useQuery({
    queryKey: ["project_members", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_members")
        .select(
          `
          *,
          profiles:user_id (full_name, email, phone, account_status)
        `,
        )
        .eq("project_id", projectId);

      if (error) throw error;
      return data as ParticipantWithProfile[];
    },
    enabled: !!projectId,
  });
};

// 2. Add Participant
export const useAddParticipant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      projectId: string;
      userId: string;
      role: Database["public"]["Enums"]["member_role"];
    }) => {
      const { data, error } = await supabase
        .from("project_members")
        .insert({
          project_id: params.projectId,
          user_id: params.userId,
          role: params.role,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["project_members", variables.projectId] });
    },
  });
};

// 3. Remove Participant
export const useRemoveParticipant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { error } = await supabase.from("project_members").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      // We don't have projectId here easily unless passed, so we can invalidate all project_members
      queryClient.invalidateQueries({ queryKey: ["project_members"] });
    },
  });
};
