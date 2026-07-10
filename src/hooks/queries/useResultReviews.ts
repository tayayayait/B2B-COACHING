import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ResultReviewRow = Database["public"]["Tables"]["result_reviews"]["Row"];
export type ResultReviewWithProfile = ResultReviewRow & {
  profiles?: {
    full_name: string | null;
  } | null;
};

// 1. Get all result reviews for a project
export const useResultReviews = (projectId: string) => {
  return useQuery({
    queryKey: ["result_reviews", "project", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("result_reviews")
        .select(
          `
          *,
          profiles:user_id (full_name)
        `,
        )
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ResultReviewWithProfile[];
    },
    enabled: !!projectId,
  });
};

// 2. Get single result review
export const useResultReview = (id: string) => {
  return useQuery({
    queryKey: ["result_reviews", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("result_reviews")
        .select(
          `
          *,
          profiles:user_id (full_name)
        `,
        )
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ResultReviewWithProfile;
    },
    enabled: !!id,
  });
};

// 3. Create result review
export const useCreateResultReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: Database["public"]["Tables"]["result_reviews"]["Insert"]) => {
      const { data, error } = await supabase
        .from("result_reviews")
        .insert(params)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["result_reviews"] });
      if (variables.project_id) {
        queryClient.invalidateQueries({
          queryKey: ["result_reviews", "project", variables.project_id],
        });
      }
    },
  });
};

// 4. Update result review
export const useUpdateResultReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...params
    }: Database["public"]["Tables"]["result_reviews"]["Update"] & { id: string }) => {
      const { data, error } = await supabase
        .from("result_reviews")
        .update(params)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["result_reviews", data.id] });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: ["result_reviews", "project", data.project_id] });
      }
    },
  });
};
