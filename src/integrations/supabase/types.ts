export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          content: string
          created_at: string
          id: string
          metadata: Json | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_tasks: {
        Row: {
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          priority: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      api_connections: {
        Row: {
          api_key: string
          api_url: string
          created_at: string
          id: string
          is_active: boolean
          last_error: string | null
          last_sync_at: string | null
          name: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          api_url: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_sync_at?: string | null
          name: string
          updated_at?: string
          username: string
        }
        Update: {
          api_key?: string
          api_url?: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          last_sync_at?: string | null
          name?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      audit_trail: {
        Row: {
          after_value: Json | null
          before_value: Json | null
          change_type: string
          changed_by: string | null
          created_at: string
          description: string | null
          entity: string
          entity_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          after_value?: Json | null
          before_value?: Json | null
          change_type: string
          changed_by?: string | null
          created_at?: string
          description?: string | null
          entity: string
          entity_id: string
          id?: string
        }
        Update: {
          after_value?: Json | null
          before_value?: Json | null
          change_type?: string
          changed_by?: string | null
          created_at?: string
          description?: string | null
          entity?: string
          entity_id?: string
          id?: string
        }
        Relationships: []
      }
      balance_transactions: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          created_at: string
          description: string | null
          id: string
          reference_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          created_at?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          created_at?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          accent_color: string
          created_at: string | null
          cta_text: string | null
          enabled: boolean
          end_date: string | null
          icon_url: string | null
          id: string
          image_url: string | null
          link: string
          position: number
          start_date: string | null
          subtitle: string
          target_audience: string
          title: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          created_at?: string | null
          cta_text?: string | null
          enabled?: boolean
          end_date?: string | null
          icon_url?: string | null
          id?: string
          image_url?: string | null
          link?: string
          position?: number
          start_date?: string | null
          subtitle?: string
          target_audience?: string
          title?: string
          type?: string
          updated_at?: string | null
        }
        Update: {
          accent_color?: string
          created_at?: string | null
          cta_text?: string | null
          enabled?: boolean
          end_date?: string | null
          icon_url?: string | null
          id?: string
          image_url?: string | null
          link?: string
          position?: number
          start_date?: string | null
          subtitle?: string
          target_audience?: string
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cached_services: {
        Row: {
          category: string | null
          connection_id: string
          credit: number | null
          external_id: string
          extra_data: Json | null
          group_name: string | null
          id: string
          name: string
          service_type: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          connection_id: string
          credit?: number | null
          external_id: string
          extra_data?: Json | null
          group_name?: string | null
          id?: string
          name: string
          service_type: string
          synced_at?: string
        }
        Update: {
          category?: string | null
          connection_id?: string
          credit?: number | null
          external_id?: string
          extra_data?: Json | null
          group_name?: string | null
          id?: string
          name?: string
          service_type?: string
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cached_services_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "api_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_services: {
        Row: {
          created_at: string
          credit: number | null
          extra_data: Json | null
          id: string
          service_external_id: string
          service_name: string
          service_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit?: number | null
          extra_data?: Json | null
          id?: string
          service_external_id: string
          service_name: string
          service_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit?: number | null
          extra_data?: Json | null
          id?: string
          service_external_id?: string
          service_name?: string
          service_type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          dhrufusion_order_id: string | null
          extra_fields: Json | null
          id: string
          imei: string | null
          order_type: string
          result: string | null
          service_id: string | null
          service_name: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dhrufusion_order_id?: string | null
          extra_fields?: Json | null
          id?: string
          imei?: string | null
          order_type?: string
          result?: string | null
          service_id?: string | null
          service_name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dhrufusion_order_id?: string | null
          extra_fields?: Json | null
          id?: string
          imei?: string | null
          order_type?: string
          result?: string | null
          service_id?: string | null
          service_name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badge: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          phone: string | null
          terms_accepted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badge?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          phone?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          badge?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          phone?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          category: string | null
          connection_id: string
          created_at: string
          credit: number | null
          external_id: string
          extra_data: Json | null
          group_name: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          sell_price: number | null
          service_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          connection_id: string
          created_at?: string
          credit?: number | null
          external_id: string
          extra_data?: Json | null
          group_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          sell_price?: number | null
          service_type?: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          connection_id?: string
          created_at?: string
          credit?: number | null
          external_id?: string
          extra_data?: Json | null
          group_name?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          sell_price?: number | null
          service_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "api_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      system_logs: {
        Row: {
          action_type: string
          created_at: string
          entity: string
          entity_id: string | null
          error_category: string | null
          error_message: string | null
          id: string
          ip_address: string | null
          request_payload: Json | null
          response_payload: Json | null
          response_time_ms: number | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          entity: string
          entity_id?: string | null
          error_category?: string | null
          error_message?: string | null
          id?: string
          ip_address?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          response_time_ms?: number | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          entity?: string
          entity_id?: string | null
          error_category?: string | null
          error_message?: string | null
          id?: string
          ip_address?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          response_time_ms?: number | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_balances: {
        Row: {
          balance: number
          created_at: string
          currency: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      cached_services_public: {
        Row: {
          category: string | null
          connection_id: string | null
          external_id: string | null
          extra_data: Json | null
          group_name: string | null
          id: string | null
          name: string | null
          service_type: string | null
          synced_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          connection_id?: string | null
          external_id?: string | null
          extra_data?: Json | null
          group_name?: string | null
          id?: string | null
          name?: string | null
          service_type?: string | null
          synced_at?: string | null
        }
        Update: {
          category?: string | null
          connection_id?: string | null
          external_id?: string | null
          extra_data?: Json | null
          group_name?: string | null
          id?: string | null
          name?: string | null
          service_type?: string | null
          synced_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cached_services_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "api_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      services_public: {
        Row: {
          category: string | null
          connection_id: string | null
          created_at: string | null
          external_id: string | null
          group_name: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          name: string | null
          sell_price: number | null
          service_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          connection_id?: string | null
          created_at?: string | null
          external_id?: string | null
          group_name?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          name?: string | null
          sell_price?: number | null
          service_type?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          connection_id?: string | null
          created_at?: string | null
          external_id?: string | null
          group_name?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          name?: string | null
          sell_price?: number | null
          service_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "api_connections"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      adjust_balance: {
        Args: {
          p_amount: number
          p_changed_by?: string
          p_description?: string
          p_reference_id?: string
          p_type: string
          p_user_id: string
        }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_action: {
        Args: {
          p_action_type: string
          p_entity: string
          p_entity_id?: string
          p_error_category?: string
          p_error_message?: string
          p_ip_address?: string
          p_request_payload?: Json
          p_response_payload?: Json
          p_response_time_ms?: number
          p_status?: string
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user" | "reseller"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "reseller"],
    },
  },
} as const
