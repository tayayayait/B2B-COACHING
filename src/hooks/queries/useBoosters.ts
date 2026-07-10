import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type BoosterRow = Database["public"]["Tables"]["boosters"]["Row"];
type BoosterInsert = Database["public"]["Tables"]["boosters"]["Insert"];
type BoosterUpdate = Database["public"]["Tables"]["boosters"]["Update"];

// 1. Get all boosters for a project
export const useBoosters = (projectId: string) => {
  return useQuery({
    queryKey: ["boosters", "project", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("boosters")
        .select("*, goal:goals(title), creator:profiles(full_name)")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!projectId,
  });
};

// 2. Get single booster
export const useBooster = (id: string) => {
  return useQuery({
    queryKey: ["boosters", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("boosters")
        .select("*, goal:goals(title), creator:profiles(full_name)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
};

// 3. Create booster
export const useCreateBooster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: BoosterInsert) => {
      const { data, error } = await supabase.from("boosters").insert(params).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["boosters"] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["boosters", "project", data.project_id] });
      }
    },
  });
};

// 4. Update booster
export const useUpdateBooster = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & BoosterUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("boosters")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["boosters"] });
      queryClient.invalidateQueries({ queryKey: ["boosters", data.id] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["boosters", "project", data.project_id] });
      }
    },
  });
};
