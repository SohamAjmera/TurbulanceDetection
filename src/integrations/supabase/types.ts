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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      aircraft_types: {
        Row: {
          created_at: string
          cruise_speed: number | null
          id: string
          length: number | null
          manufacturer: string
          max_altitude: number | null
          model: string
          turbulence_sensitivity: number | null
          updated_at: string
          wingspan: number | null
        }
        Insert: {
          created_at?: string
          cruise_speed?: number | null
          id?: string
          length?: number | null
          manufacturer: string
          max_altitude?: number | null
          model: string
          turbulence_sensitivity?: number | null
          updated_at?: string
          wingspan?: number | null
        }
        Update: {
          created_at?: string
          cruise_speed?: number | null
          id?: string
          length?: number | null
          manufacturer?: string
          max_altitude?: number | null
          model?: string
          turbulence_sensitivity?: number | null
          updated_at?: string
          wingspan?: number | null
        }
        Relationships: []
      }
      flight_routes: {
        Row: {
          aircraft_type_id: string | null
          arrival_airport: string
          arrival_lat: number
          arrival_lng: number
          created_at: string
          departure_airport: string
          departure_lat: number
          departure_lng: number
          flight_number: string | null
          id: string
          planned_altitude: number | null
          planned_arrival: string | null
          planned_departure: string | null
          route_distance: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          aircraft_type_id?: string | null
          arrival_airport: string
          arrival_lat: number
          arrival_lng: number
          created_at?: string
          departure_airport: string
          departure_lat: number
          departure_lng: number
          flight_number?: string | null
          id?: string
          planned_altitude?: number | null
          planned_arrival?: string | null
          planned_departure?: string | null
          route_distance?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          aircraft_type_id?: string | null
          arrival_airport?: string
          arrival_lat?: number
          arrival_lng?: number
          created_at?: string
          departure_airport?: string
          departure_lat?: number
          departure_lng?: number
          flight_number?: string | null
          id?: string
          planned_altitude?: number | null
          planned_arrival?: string | null
          planned_departure?: string | null
          route_distance?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flight_routes_aircraft_type_id_fkey"
            columns: ["aircraft_type_id"]
            isOneToOne: false
            referencedRelation: "aircraft_types"
            referencedColumns: ["id"]
          },
        ]
      }
      turbulence_predictions: {
        Row: {
          ai_model_used: string | null
          confidence_score: number | null
          created_at: string
          flight_route_id: string | null
          id: string
          prediction_data: Json
          recommended_altitude: number | null
          recommended_route_adjustments: string | null
          risk_level: string | null
          user_id: string | null
          valid_until: string | null
        }
        Insert: {
          ai_model_used?: string | null
          confidence_score?: number | null
          created_at?: string
          flight_route_id?: string | null
          id?: string
          prediction_data: Json
          recommended_altitude?: number | null
          recommended_route_adjustments?: string | null
          risk_level?: string | null
          user_id?: string | null
          valid_until?: string | null
        }
        Update: {
          ai_model_used?: string | null
          confidence_score?: number | null
          created_at?: string
          flight_route_id?: string | null
          id?: string
          prediction_data?: Json
          recommended_altitude?: number | null
          recommended_route_adjustments?: string | null
          risk_level?: string | null
          user_id?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "turbulence_predictions_flight_route_id_fkey"
            columns: ["flight_route_id"]
            isOneToOne: false
            referencedRelation: "flight_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      turbulence_records: {
        Row: {
          aircraft_type_id: string | null
          altitude: number
          automated_detection: boolean | null
          duration: number | null
          flight_route_id: string | null
          id: string
          intensity: number
          lat: number
          lng: number
          pilot_report: string | null
          recorded_at: string
          weather_conditions: Json | null
        }
        Insert: {
          aircraft_type_id?: string | null
          altitude: number
          automated_detection?: boolean | null
          duration?: number | null
          flight_route_id?: string | null
          id?: string
          intensity: number
          lat: number
          lng: number
          pilot_report?: string | null
          recorded_at?: string
          weather_conditions?: Json | null
        }
        Update: {
          aircraft_type_id?: string | null
          altitude?: number
          automated_detection?: boolean | null
          duration?: number | null
          flight_route_id?: string | null
          id?: string
          intensity?: number
          lat?: number
          lng?: number
          pilot_report?: string | null
          recorded_at?: string
          weather_conditions?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "turbulence_records_aircraft_type_id_fkey"
            columns: ["aircraft_type_id"]
            isOneToOne: false
            referencedRelation: "aircraft_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turbulence_records_flight_route_id_fkey"
            columns: ["flight_route_id"]
            isOneToOne: false
            referencedRelation: "flight_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      weather_data: {
        Row: {
          altitude: number
          cloud_coverage: number | null
          data_source: string | null
          humidity: number | null
          id: string
          lat: number
          lng: number
          precipitation: number | null
          pressure: number | null
          recorded_at: string
          temperature: number | null
          visibility: number | null
          wind_direction: number | null
          wind_speed: number | null
        }
        Insert: {
          altitude: number
          cloud_coverage?: number | null
          data_source?: string | null
          humidity?: number | null
          id?: string
          lat: number
          lng: number
          precipitation?: number | null
          pressure?: number | null
          recorded_at?: string
          temperature?: number | null
          visibility?: number | null
          wind_direction?: number | null
          wind_speed?: number | null
        }
        Update: {
          altitude?: number
          cloud_coverage?: number | null
          data_source?: string | null
          humidity?: number | null
          id?: string
          lat?: number
          lng?: number
          precipitation?: number | null
          pressure?: number | null
          recorded_at?: string
          temperature?: number | null
          visibility?: number | null
          wind_direction?: number | null
          wind_speed?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
