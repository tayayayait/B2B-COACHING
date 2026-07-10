import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ActionItemRow = Database["public"]["Tables"]["action_items"]["Row"];
type ActionItemInsert = Database["public"]["Tables"]["action_items"]["Insert"];
type ActionItemUpdate = Database["public"]["Tables"]["action_items"]["Update"];

// 1. Get all action items for a project
export const useActionItems = (projectId: string) => {
  return useQuery({
    queryKey: ["action_items", "project", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("action_items")
        .select("*, goal:goals(title), coachee:profiles(full_name)")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!projectId,
  });
};

// 2. Get single action item
export const useActionItem = (id: string) => {
  return useQuery({
    queryKey: ["action_items", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("action_items")
        .select("*, goal:goals(title), coachee:profiles(full_name)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
};

// 3. Create action item
export const useCreateActionItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: ActionItemInsert) => {
      const { data, error } = await supabase.from("action_items").insert(params).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["action_items"] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["action_items", "project", data.project_id] });
      }
    },
  });
};

// 4. Update action item
export const useUpdateActionItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & ActionItemUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("action_items")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["action_items"] });
      queryClient.invalidateQueries({ queryKey: ["action_items", data.id] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["action_items", "project", data.project_id] });
      }
    },
  });
};
