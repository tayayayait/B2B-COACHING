import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type CoachingLogRow = Database["public"]["Tables"]["coaching_logs"]["Row"];
type CoachingLogInsert = Database["public"]["Tables"]["coaching_logs"]["Insert"];
type CoachingLogUpdate = Database["public"]["Tables"]["coaching_logs"]["Update"];

// 1. Get coaching log by session ID
export const useCoachingLog = (sessionId: string) => {
  return useQuery({
    queryKey: ["coaching_logs", "session", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coaching_logs")
        .select("*")
        .eq("session_id", sessionId)
        .maybeSingle();

      if (error) throw error;
      return data as CoachingLogRow | null;
    },
    enabled: !!sessionId,
  });
};

// 2. Create coaching log
export const useCreateCoachingLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CoachingLogInsert) => {
      const { data, error } = await supabase.from("coaching_logs").insert(params).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["coaching_logs"] });
      queryClient.invalidateQueries({ queryKey: ["coaching_logs", "session", data.session_id] });
    },
  });
};

// 3. Update coaching log
export const useUpdateCoachingLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & CoachingLogUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("coaching_logs")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["coaching_logs"] });
      queryClient.invalidateQueries({ queryKey: ["coaching_logs", "session", data.session_id] });
    },
  });
};
