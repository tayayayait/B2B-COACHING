import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type FileAssetRow = Database["public"]["Tables"]["file_assets"]["Row"];

export const useLibraryFiles = (category?: string) => {
  return useQuery({
    queryKey: ["libraryFiles", category],
    queryFn: async () => {
      let query = supabase
        .from("file_assets")
        .select("*")
        .eq("owner_type", "global")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (category) {
        query = query.eq("category", category);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as FileAssetRow[];
    },
  });
};

export const useUploadLibraryFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      file: File;
      category: string;
      ownerId?: string;
      visibilityScope?: string;
    }) => {
      const fileExt = params.file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `library/${params.category}/${fileName}`;

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("assets")
        .upload(filePath, params.file);

      if (uploadError) throw uploadError;

      // Insert record into file_assets table
      const { data, error: dbError } = await supabase
        .from("file_assets")
        .insert({
          owner_type: "global",
          owner_id: params.ownerId || "system",
          category: params.category,
          file_name: params.file.name,
          storage_key: filePath,
          mime_type: params.file.type,
          size_bytes: params.file.size,
          visibility_scope: params.visibilityScope || "public",
          status: "active",
        })
        .select()
        .single();

      if (dbError) throw dbError;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["libraryFiles"] });
    },
  });
};

export const useDeleteLibraryFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, storageKey }: { id: string; storageKey: string }) => {
      // Remove from storage
      const { error: storageError } = await supabase.storage
        .from("assets")
        .remove([storageKey]);

      if (storageError) throw storageError;

      // Soft delete from file_assets table
      const { data, error: dbError } = await supabase
        .from("file_assets")
        .update({ deleted_at: new Date().toISOString(), status: "deleted" })
        .eq("id", id)
        .select()
        .single();

      if (dbError) throw dbError;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["libraryFiles"] });
    },
  });
};
