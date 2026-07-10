import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type GoalRow = Database["public"]["Tables"]["goals"]["Row"];
type GoalInsert = Database["public"]["Tables"]["goals"]["Insert"];
type GoalUpdate = Database["public"]["Tables"]["goals"]["Update"];

type BehaviorIndicatorRow = Database["public"]["Tables"]["behavior_indicators"]["Row"];
type BehaviorIndicatorInsert = Database["public"]["Tables"]["behavior_indicators"]["Insert"];
type BehaviorIndicatorUpdate = Database["public"]["Tables"]["behavior_indicators"]["Update"];

// 1. Get all goals for a project
export const useGoals = (projectId: string) => {
  return useQuery({
    queryKey: ["goals", "project", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("goals")
        .select(
          "*, project:projects(name), coachee:profiles(full_name), behavior_indicators(count)",
        )
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!projectId,
  });
};

// 1.5 Get all goals for current user
export const useAllGoals = (userId?: string, role?: string) => {
  return useQuery({
    queryKey: ["goals", "all", userId, role],
    queryFn: async () => {
      let query = supabase
        .from("goals")
        .select(
          "*, project:projects(name), coachee:profiles(full_name), behavior_indicators(count)",
        )
        .order("created_at", { ascending: false });

      if (role === "coachee" && userId) {
        query = query.eq("coachee_id", userId);
      }
      // Note: for coach/PM, we might need a more complex join via project_members, but for now we fetch all or filter later

      const { data, error } = await query;

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
};

// 2. Get single goal
export const useGoal = (goalId: string) => {
  return useQuery({
    queryKey: ["goals", goalId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("goals")
        .select("*, project:projects(name), coachee:profiles(full_name), behavior_indicators(*)")
        .eq("id", goalId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!goalId,
  });
};

// 3. Create goal
export const useCreateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: GoalInsert) => {
      const { data, error } = await supabase.from("goals").insert(params).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["goals", "project", data.project_id] });
      }
    },
  });
};

// 4. Update goal
export const useUpdateGoal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & GoalUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("goals")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goals", data.id] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["goals", "project", data.project_id] });
      }
    },
  });
};

// 5. Get behavior indicators for a goal
export const useBehaviorIndicators = (goalId: string) => {
  return useQuery({
    queryKey: ["behavior_indicators", "goal", goalId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("behavior_indicators")
        .select("*")
        .eq("goal_id", goalId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as BehaviorIndicatorRow[];
    },
    enabled: !!goalId,
  });
};

// 6. Create behavior indicator
export const useCreateBehaviorIndicator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: BehaviorIndicatorInsert) => {
      const { data, error } = await supabase
        .from("behavior_indicators")
        .insert(params)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["behavior_indicators", "goal", data.goal_id] });
    },
  });
};

// 7. Update behavior indicator
export const useUpdateBehaviorIndicator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string } & BehaviorIndicatorUpdate) => {
      const { id, ...updateData } = params;
      const { data, error } = await supabase
        .from("behavior_indicators")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["behavior_indicators", "goal", data.goal_id] });
    },
  });
};

// 8. Delete behavior indicator
export const useDeleteBehaviorIndicator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      // Fetch to get goal_id for cache invalidation
      const { data: existing, error: fetchError } = await supabase
        .from("behavior_indicators")
        .select("goal_id")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      const { error } = await supabase.from("behavior_indicators").delete().eq("id", id);

      if (error) throw error;
      return existing;
    },
    onSuccess: (data) => {
      if (data?.goal_id) {
        queryClient.invalidateQueries({ queryKey: ["behavior_indicators", "goal", data.goal_id] });
      }
    },
  });
};
