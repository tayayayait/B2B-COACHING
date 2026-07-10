import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ClientRow = Database["public"]["Tables"]["clients"]["Row"];
type ClientInsert = Database["public"]["Tables"]["clients"]["Insert"];
type ClientUpdate = Database["public"]["Tables"]["clients"]["Update"];

export const useClients = () => {
  return useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        const local = localStorage.getItem("mock_clients");
        return local ? JSON.parse(local) : [];
      }

      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ClientRow[];
    },
  });
};

export const useClient = (id: string) => {
  return useQuery({
    queryKey: ["clients", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ClientRow;
    },
    enabled: !!id,
  });
};

export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (client: ClientInsert) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        return {
          ...client,
          id: `mock-client-${Date.now()}`,
          created_at: new Date().toISOString(),
        } as any;
      }

      const { data, error } = await supabase
        .from("clients")
        .insert(client)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (newClient) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass && newClient) {
        queryClient.setQueryData(["clients"], (old: any) => {
          const current = Array.isArray(old) ? old : [];
          const updated = [newClient, ...current];
          localStorage.setItem("mock_clients", JSON.stringify(updated));
          return updated;
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["clients"] });
      }
    },
  });
};

export const useUpdateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: ClientUpdate }) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        return { id, ...updates } as any;
      }

      const { data, error } = await supabase
        .from("clients")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        queryClient.setQueryData(["clients"], (old: any) => {
          if (!Array.isArray(old)) return old;
          return old.map((c) => (c.id === variables.id ? { ...c, ...variables.updates } : c));
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["clients"] });
        queryClient.invalidateQueries({ queryKey: ["clients", variables.id] });
      }
    },
  });
};
