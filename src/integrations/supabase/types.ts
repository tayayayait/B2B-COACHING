export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      action_items: {
        Row: {
          coachee_id: string;
          created_at: string;
          description: string | null;
          due_date: string | null;
          goal_id: string | null;
          id: string;
          progress: number;
          project_id: string;
          status: Database["public"]["Enums"]["action_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          coachee_id: string;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          goal_id?: string | null;
          id?: string;
          progress?: number;
          project_id: string;
          status?: Database["public"]["Enums"]["action_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          coachee_id?: string;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          goal_id?: string | null;
          id?: string;
          progress?: number;
          project_id?: string;
          status?: Database["public"]["Enums"]["action_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "action_items_coachee_id_profiles_fkey";
            columns: ["coachee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "action_items_goal_id_fkey";
            columns: ["goal_id"];
            isOneToOne: false;
            referencedRelation: "goals";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "action_items_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          id: string;
          tenant_id: string | null;
          user_id: string | null;
          action: string;
          resource_type: string;
          resource_id: string;
          details: Json | null;
          ip_address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id?: string | null;
          user_id?: string | null;
          action: string;
          resource_type: string;
          resource_id: string;
          details?: Json | null;
          ip_address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string | null;
          user_id?: string | null;
          action?: string;
          resource_type?: string;
          resource_id?: string;
          details?: Json | null;
          ip_address?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      behavior_indicators: {
        Row: {
          id: string;
          goal_id: string;
          behavior_text: string;
          frequency: string;
          target_count: number | null;
          evidence_type: string | null;
          priority: string | null;
          status: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          goal_id: string;
          behavior_text: string;
          frequency?: string;
          target_count?: number | null;
          evidence_type?: string | null;
          priority?: string | null;
          status?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          goal_id?: string;
          behavior_text?: string;
          frequency?: string;
          target_count?: number | null;
          evidence_type?: string | null;
          priority?: string | null;
          status?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "behavior_indicators_goal_id_fkey";
            columns: ["goal_id"];
            isOneToOne: false;
            referencedRelation: "goals";
            referencedColumns: ["id"];
          },
        ];
      };
      boosters: {
        Row: {
          id: string;
          project_id: string;
          goal_id: string | null;
          creator_id: string;
          type: string;
          title: string;
          description: string | null;
          content: Json;
          audience: Json | null;
          schedule: Json | null;
          due_at: string | null;
          status: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          goal_id?: string | null;
          creator_id: string;
          type: string;
          title: string;
          description?: string | null;
          content?: Json;
          audience?: Json | null;
          schedule?: Json | null;
          due_at?: string | null;
          status?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          goal_id?: string | null;
          creator_id?: string;
          type?: string;
          title?: string;
          description?: string | null;
          content?: Json;
          audience?: Json | null;
          schedule?: Json | null;
          due_at?: string | null;
          status?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      booster_responses: {
        Row: {
          id: string;
          booster_id: string;
          respondent_id: string;
          response: Json;
          feedback: Json | null;
          status: string | null;
          submitted_at: string | null;
          feedback_at: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          booster_id: string;
          respondent_id: string;
          response?: Json;
          feedback?: Json | null;
          status?: string | null;
          submitted_at?: string | null;
          feedback_at?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          booster_id?: string;
          respondent_id?: string;
          response?: Json;
          feedback?: Json | null;
          status?: string | null;
          submitted_at?: string | null;
          feedback_at?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      checkins: {
        Row: {
          action_item_id: string;
          coachee_id: string;
          created_at: string;
          id: string;
          note: string;
          obstacles: string | null;
          progress: number;
          support_request: string | null;
        };
        Insert: {
          action_item_id: string;
          coachee_id: string;
          created_at?: string;
          id?: string;
          note: string;
          obstacles?: string | null;
          progress?: number;
          support_request?: string | null;
        };
        Update: {
          action_item_id?: string;
          coachee_id?: string;
          created_at?: string;
          id?: string;
          note?: string;
          obstacles?: string | null;
          progress?: number;
          support_request?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "checkins_action_item_id_fkey";
            columns: ["action_item_id"];
            isOneToOne: false;
            referencedRelation: "action_items";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          contact_email: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          industry: string | null;
          name: string;
          domains: string[] | null;
          timezone: string | null;
          privacy_policy: Json | null;
          aggregate_threshold: number | null;
          status: string | null;
          tenant_id: string | null;
          updated_at: string | null;
          deleted_at: string | null;
        };
        Insert: {
          contact_email?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          industry?: string | null;
          name: string;
          domains?: string[] | null;
          timezone?: string | null;
          privacy_policy?: Json | null;
          aggregate_threshold?: number | null;
          status?: string | null;
          tenant_id?: string | null;
          updated_at?: string | null;
          deleted_at?: string | null;
        };
        Update: {
          contact_email?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          industry?: string | null;
          name?: string;
          domains?: string[] | null;
          timezone?: string | null;
          privacy_policy?: Json | null;
          aggregate_threshold?: number | null;
          status?: string | null;
          tenant_id?: string | null;
          updated_at?: string | null;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      coach_assignments: {
        Row: {
          id: string;
          project_id: string;
          coachee_member_id: string;
          coach_member_id: string;
          is_primary: boolean | null;
          start_at: string | null;
          end_at: string | null;
          status: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          coachee_member_id: string;
          coach_member_id: string;
          is_primary?: boolean | null;
          start_at?: string | null;
          end_at?: string | null;
          status?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          coachee_member_id?: string;
          coach_member_id?: string;
          is_primary?: boolean | null;
          start_at?: string | null;
          end_at?: string | null;
          status?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      coaching_logs: {
        Row: {
          id: string;
          session_id: string;
          summary: Json | null;
          topics: Json | null;
          insights: string | null;
          agreed_actions: Json | null;
          support_needs: Json | null;
          coach_private_notes: string | null;
          next_session: Json | null;
          visibility_by_section: Json | null;
          status: string | null;
          submitted_at: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          session_id: string;
          summary?: Json | null;
          topics?: Json | null;
          insights?: string | null;
          agreed_actions?: Json | null;
          support_needs?: Json | null;
          coach_private_notes?: string | null;
          next_session?: Json | null;
          visibility_by_section?: Json | null;
          status?: string | null;
          submitted_at?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          session_id?: string;
          summary?: Json | null;
          topics?: Json | null;
          insights?: string | null;
          agreed_actions?: Json | null;
          support_needs?: Json | null;
          coach_private_notes?: string | null;
          next_session?: Json | null;
          visibility_by_section?: Json | null;
          status?: string | null;
          submitted_at?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      file_assets: {
        Row: {
          id: string;
          owner_type: string;
          owner_id: string;
          category: string;
          file_name: string;
          storage_key: string;
          mime_type: string | null;
          size_bytes: number | null;
          visibility_scope: string | null;
          status: string | null;
          version: number | null;
          created_at: string | null;
          updated_at: string | null;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          owner_type: string;
          owner_id: string;
          category: string;
          file_name: string;
          storage_key: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          visibility_scope?: string | null;
          status?: string | null;
          version?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          owner_type?: string;
          owner_id?: string;
          category?: string;
          file_name?: string;
          storage_key?: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          visibility_scope?: string | null;
          status?: string | null;
          version?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      goals: {
        Row: {
          behavior_indicators: string | null;
          coachee_id: string;
          created_at: string;
          description: string | null;
          id: string;
          project_id: string;
          status: Database["public"]["Enums"]["goal_status"];
          target_date: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          behavior_indicators?: string | null;
          coachee_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          project_id: string;
          status?: Database["public"]["Enums"]["goal_status"];
          target_date?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          behavior_indicators?: string | null;
          coachee_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          project_id?: string;
          status?: Database["public"]["Enums"]["goal_status"];
          target_date?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "goals_coachee_id_profiles_fkey";
            columns: ["coachee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "goals_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          link: string | null;
          is_read: boolean | null;
          metadata: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          link?: string | null;
          is_read?: boolean | null;
          metadata?: Json | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string | null;
          link?: string | null;
          is_read?: boolean | null;
          metadata?: Json | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          bio: string | null;
          created_at: string;
          email: string | null;
          full_name: string | null;
          id: string;
          phone: string | null;
          updated_at: string;
          account_status: string | null;
          email_verified_at: string | null;
          locale: string | null;
        };
        Insert: {
          bio?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          updated_at?: string;
          account_status?: string | null;
          email_verified_at?: string | null;
          locale?: string | null;
        };
        Update: {
          bio?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string;
          account_status?: string | null;
          email_verified_at?: string | null;
          locale?: string | null;
        };
        Relationships: [];
      };
      project_members: {
        Row: {
          coach_user_id: string | null;
          created_at: string;
          id: string;
          project_id: string;
          role: Database["public"]["Enums"]["member_role"];
          user_id: string;
        };
        Insert: {
          coach_user_id?: string | null;
          created_at?: string;
          id?: string;
          project_id: string;
          role: Database["public"]["Enums"]["member_role"];
          user_id: string;
        };
        Update: {
          coach_user_id?: string | null;
          created_at?: string;
          id?: string;
          project_id?: string;
          role?: Database["public"]["Enums"]["member_role"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_members_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_members_user_id_profiles_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          client_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          end_date: string | null;
          id: string;
          name: string;
          start_date: string | null;
          status: Database["public"]["Enums"]["project_status"];
          type: Database["public"]["Enums"]["project_type"];
          updated_at: string;
        };
        Insert: {
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date?: string | null;
          id?: string;
          name: string;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["project_status"];
          type?: Database["public"]["Enums"]["project_type"];
          updated_at?: string;
        };
        Update: {
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date?: string | null;
          id?: string;
          name?: string;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["project_status"];
          type?: Database["public"]["Enums"]["project_type"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      result_reviews: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          coachee_sections: Json | null;
          coach_sections: Json | null;
          pm_sections: Json | null;
          consent: Json | null;
          status: string | null;
          version: number | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          coachee_sections?: Json | null;
          coach_sections?: Json | null;
          pm_sections?: Json | null;
          consent?: Json | null;
          status?: string | null;
          version?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          coachee_sections?: Json | null;
          coach_sections?: Json | null;
          pm_sections?: Json | null;
          consent?: Json | null;
          status?: string | null;
          version?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          agenda: string | null;
          coach_id: string | null;
          coachee_id: string;
          coaching_log: string | null;
          created_at: string;
          duration_minutes: number | null;
          id: string;
          next_actions: string | null;
          project_id: string;
          scheduled_at: string | null;
          session_number: number;
          status: Database["public"]["Enums"]["session_status"];
          updated_at: string;
        };
        Insert: {
          agenda?: string | null;
          coach_id?: string | null;
          coachee_id: string;
          coaching_log?: string | null;
          created_at?: string;
          duration_minutes?: number | null;
          id?: string;
          next_actions?: string | null;
          project_id: string;
          scheduled_at?: string | null;
          session_number?: number;
          status?: Database["public"]["Enums"]["session_status"];
          updated_at?: string;
        };
        Update: {
          agenda?: string | null;
          coach_id?: string | null;
          coachee_id?: string;
          coaching_log?: string | null;
          created_at?: string;
          duration_minutes?: number | null;
          id?: string;
          next_actions?: string | null;
          project_id?: string;
          scheduled_at?: string | null;
          session_number?: number;
          status?: Database["public"]["Enums"]["session_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_coachee_id_profiles_fkey";
            columns: ["coachee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sessions_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_project_member: {
        Args: { _project_id: string; _user_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      action_status: "PENDING" | "IN_PROGRESS" | "DONE" | "DROPPED";
      app_role: "admin" | "pm" | "coach" | "client_hr" | "coachee";
      goal_status:
        | "DRAFT"
        | "AGREED"
        | "IN_PROGRESS"
        | "COMPLETED"
        | "CANCELLED"
        | "SUBMITTED"
        | "REVISION_REQUESTED"
        | "COACH_APPROVED"
        | "CHANGE_REQUESTED";
      member_role: "pm" | "coach" | "coachee";
      project_status:
        | "DRAFT"
        | "ACTIVE"
        | "COMPLETED"
        | "ARCHIVED"
        | "SETUP"
        | "READY"
        | "PAUSED"
        | "REVIEWING"
        | "CANCELLED";
      project_type: "ONE_TO_ONE_COACHING" | "GROUP_COACHING" | "WORKSHOP" | "HYBRID";
      session_status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      action_status: ["PENDING", "IN_PROGRESS", "DONE", "DROPPED"],
      app_role: ["admin", "pm", "coach", "client_hr", "coachee"],
      goal_status: [
        "DRAFT",
        "AGREED",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
        "SUBMITTED",
        "REVISION_REQUESTED",
        "COACH_APPROVED",
        "CHANGE_REQUESTED",
      ],
      member_role: ["pm", "coach", "coachee"],
      project_status: [
        "DRAFT",
        "ACTIVE",
        "COMPLETED",
        "ARCHIVED",
        "SETUP",
        "READY",
        "PAUSED",
        "REVIEWING",
        "CANCELLED",
      ],
      project_type: ["ONE_TO_ONE_COACHING", "GROUP_COACHING", "WORKSHOP", "HYBRID"],
      session_status: ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"],
    },
  },
} as const;
