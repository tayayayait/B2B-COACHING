import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type CheckinRow = Database["public"]["Tables"]["checkins"]["Row"];
type CheckinInsert = Database["public"]["Tables"]["checkins"]["Insert"];
type CheckinUpdate = Database["public"]["Tables"]["checkins"]["Update"];

// 1. Get all checkins for an action item
export const useCheckins = (actionItemId: string) => {
  return useQuery({
    queryKey: ["checkins", "action_item", actionItemId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("checkins")
        .select("*, coachee:profiles(full_name)")
        .eq("action_item_id", actionItemId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!actionItemId,
  });
};

// 2. Create checkin
export const useCreateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CheckinInsert) => {
      const { data, error } = await supabase.from("checkins").insert(params).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
      if (data.action_item_id) {
        queryClient.invalidateQueries({
          queryKey: ["checkins", "action_item", data.action_item_id],
        });
      }
    },
  });
};

// 3. Update checkin
export const useUpdateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & CheckinUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("checkins")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
      if (data.action_item_id) {
        queryClient.invalidateQueries({
          queryKey: ["checkins", "action_item", data.action_item_id],
        });
      }
    },
  });
};
