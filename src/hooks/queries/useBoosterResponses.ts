import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type BoosterResponseRow = Database["public"]["Tables"]["booster_responses"]["Row"];
type BoosterResponseInsert = Database["public"]["Tables"]["booster_responses"]["Insert"];
type BoosterResponseUpdate = Database["public"]["Tables"]["booster_responses"]["Update"];

// 1. Get all responses for a booster
export const useBoosterResponses = (boosterId: string) => {
  return useQuery({
    queryKey: ["booster_responses", "booster", boosterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("booster_responses")
        .select("*, respondent:profiles(full_name)")
        .eq("booster_id", boosterId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!boosterId,
  });
};

// 2. Create booster response
export const useCreateBoosterResponse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: BoosterResponseInsert) => {
      const { data, error } = await supabase
        .from("booster_responses")
        .insert(params)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["booster_responses"] });
      if (data.booster_id) {
        queryClient.invalidateQueries({
          queryKey: ["booster_responses", "booster", data.booster_id],
        });
      }
    },
  });
};

// 3. Update booster response
export const useUpdateBoosterResponse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & BoosterResponseUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("booster_responses")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["booster_responses"] });
      if (data.booster_id) {
        queryClient.invalidateQueries({
          queryKey: ["booster_responses", "booster", data.booster_id],
        });
      }
    },
  });
};
