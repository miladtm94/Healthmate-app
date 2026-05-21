/**
 * Stub Database type. Replace by running:
 *   pnpm supabase:typegen
 * which writes generated types from your Supabase project schema.
 *
 * Until then, queries are typed `any` — accept this for the scaffold.
 */
export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: Record<string, { Row: any; Insert: any; Update: any }>;
    Views: Record<string, { Row: any }>;
    Functions: Record<string, { Args: any; Returns: any }>;
    Enums: Record<string, string>;
    CompositeTypes: Record<string, any>;
  };
}
