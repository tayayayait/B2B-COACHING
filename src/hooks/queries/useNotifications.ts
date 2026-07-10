import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];

// 1. Get all notifications for a user
export const useNotifications = (userId: string) => {
  return useQuery({
    queryKey: ["notifications", "user", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
};

// 2. Mark notification as read
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data, error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      if (data.user_id) {
        queryClient.invalidateQueries({ queryKey: ["notifications", "user", data.user_id] });
      }
    },
  });
};

// 3. Delete notification
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      // Fetch user_id for cache invalidation
      const { data: existing, error: fetchError } = await supabase
        .from("notifications")
        .select("user_id")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      const { error } = await supabase.from("notifications").delete().eq("id", id);

      if (error) throw error;
      return existing;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      if (data?.user_id) {
        queryClient.invalidateQueries({ queryKey: ["notifications", "user", data.user_id] });
      }
    },
  });
};
