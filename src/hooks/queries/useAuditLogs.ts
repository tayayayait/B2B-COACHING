import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type AuditLogRow = Database["public"]["Tables"]["audit_logs"]["Row"];

export const useAuditLogs = (tenantId?: string) => {
  return useQuery({
    queryKey: ["auditLogs", tenantId],
    queryFn: async () => {
      let query = supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false });

      if (tenantId) {
        query = query.eq("tenant_id", tenantId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as AuditLogRow[];
    },
  });
};
