import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type FileAssetRow = Database["public"]["Tables"]["file_assets"]["Row"];

export const useMaterials = (projectId: string) => {
  return useQuery({
    queryKey: ["file_assets", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("file_assets")
        .select("*")
        .eq("owner_type", "PROJECT")
        .eq("owner_id", projectId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as FileAssetRow[];
    },
    enabled: !!projectId,
  });
};

export const useCreateMaterial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      owner_id: string;
      category: string;
      file_name: string;
      storage_key: string;
      mime_type?: string;
      size_bytes?: number;
      visibility_scope?: string;
    }) => {
      const { data, error } = await supabase
        .from("file_assets")
        .insert({
          owner_type: "PROJECT",
          owner_id: params.owner_id,
          category: params.category,
          file_name: params.file_name,
          storage_key: params.storage_key,
          mime_type: params.mime_type,
          size_bytes: params.size_bytes,
          visibility_scope: params.visibility_scope || "PROJECT_MEMBER",
          status: "ACTIVE",
          version: 1,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["file_assets", variables.owner_id] });
    },
  });
};

export const useDeleteMaterial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, owner_id }: { id: string; owner_id: string }) => {
      const { error } = await supabase
        .from("file_assets")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["file_assets", variables.owner_id] });
    },
  });
};
