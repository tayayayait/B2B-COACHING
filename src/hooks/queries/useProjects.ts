import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type ClientRow = Database["public"]["Tables"]["clients"]["Row"];

export type ProjectWithClient = ProjectRow & {
  clients: Pick<ClientRow, "name" | "industry"> | null;
  // Computed fields added by UI mapping
  progress?: number;
  coachCount?: number;
  coacheeCount?: number;
};

// 1. Get all projects
export const useProjects = () => {
  return useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        const local = localStorage.getItem("mock_projects");
        return local ? JSON.parse(local) : [];
      }

      const { data, error } = await supabase
        .from("projects")
        .select(
          `
          *,
          clients!projects_client_id_fkey (name, industry)
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ProjectWithClient[];
    },
  });
};

// 2. Get single project
export const useProject = (id: string) => {
  return useQuery({
    queryKey: ["projects", id],
    queryFn: async () => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        const local = localStorage.getItem("mock_projects");
        const projects = local ? JSON.parse(local) : [];
        return projects.find((p: any) => p.id === id) || null;
      }

      const { data, error } = await supabase
        .from("projects")
        .select(
          `
          *,
          clients!projects_client_id_fkey (name, industry)
        `,
        )
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ProjectWithClient;
    },
    enabled: !!id,
  });
};

// 3. Create project (with client lookup/creation)
export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      clientName: string;
      name: string;
      type: Database["public"]["Enums"]["project_type"];
      description?: string;
      targetCount?: number;
      sessionCount?: number;
    }) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        const newProject = {
          id: `mock-project-${Date.now()}`,
          client_id: `mock-client-${Date.now()}`,
          name: params.name,
          type: params.type,
          description: params.description,
          status: "SETUP",
          created_at: new Date().toISOString(),
          clients: { name: params.clientName, industry: "" },
        };
        return newProject as any;
      }

      // 1. Find or create client
      let clientId: string;
      const { data: existingClient, error: clientSearchError } = await supabase
        .from("clients")
        .select("id")
        .eq("name", params.clientName)
        .maybeSingle();

      if (clientSearchError) throw clientSearchError;

      if (existingClient) {
        clientId = existingClient.id;
      } else {
        const { data: newClient, error: createClientError } = await supabase
          .from("clients")
          .insert({ name: params.clientName })
          .select("id")
          .single();
        if (createClientError) throw createClientError;
        clientId = newClient.id;
      }

      // 2. Create project
      const { data: newProject, error: createProjectError } = await supabase
        .from("projects")
        .insert({
          client_id: clientId,
          name: params.name,
          type: params.type,
          description: params.description,
          status: "SETUP", // Using new enum value
        })
        .select()
        .single();

      if (createProjectError) throw createProjectError;
      return newProject;
    },
    onSuccess: (newProject) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass && newProject) {
        queryClient.setQueryData(["projects"], (old: any) => {
          const current = Array.isArray(old) ? old : [];
          const updated = [newProject, ...current];
          localStorage.setItem("mock_projects", JSON.stringify(updated));
          return updated;
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
      }
    },
  });
};

// 4. Update project status
export const useUpdateProjectStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: Database["public"]["Enums"]["project_status"];
    }) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        return { id, status } as any;
      }

      const { data, error } = await supabase
        .from("projects")
        .update({ status })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
      if (isBypass) {
        queryClient.setQueryData(["projects"], (old: any) => {
          if (!Array.isArray(old)) return old;
          const updated = old.map((p) => (p.id === variables.id ? { ...p, status: variables.status } : p));
          localStorage.setItem("mock_projects", JSON.stringify(updated));
          return updated;
        });
        queryClient.setQueryData(["projects", variables.id], (old: any) => {
          if (!old) return old;
          return { ...old, status: variables.status };
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        queryClient.invalidateQueries({ queryKey: ["projects", variables.id] });
      }
    },
  });
};
