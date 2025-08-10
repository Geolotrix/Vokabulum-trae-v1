export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          email: string
          display_name: string | null
          avatar_url: string | null
          settings: Json | null
          daily_goal: number
          streak: number
          last_activity: string | null
        }
        Insert: {
          id: string
          created_at?: string
          updated_at?: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          settings?: Json | null
          daily_goal?: number
          streak?: number
          last_activity?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          email?: string
          display_name?: string | null
          avatar_url?: string | null
          settings?: Json | null
          daily_goal?: number
          streak?: number
          last_activity?: string | null
        }
      }
      vocabulary_lists: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          title: string
          description: string | null
          language_code: string
          native_language_code: string
          category: string | null
          tags: string[] | null
          is_public: boolean
          user_id: string | null
          is_system: boolean
          difficulty: number
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          title: string
          description?: string | null
          language_code: string
          native_language_code: string
          category?: string | null
          tags?: string[] | null
          is_public?: boolean
          user_id?: string | null
          is_system?: boolean
          difficulty?: number
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          title?: string
          description?: string | null
          language_code?: string
          native_language_code?: string
          category?: string | null
          tags?: string[] | null
          is_public?: boolean
          user_id?: string | null
          is_system?: boolean
          difficulty?: number
        }
      }
      vocabulary_items: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          list_id: string
          term: string
          definition: string
          example: string | null
          notes: string | null
          audio_url: string | null
          image_url: string | null
          part_of_speech: string | null
          difficulty: number
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          list_id: string
          term: string
          definition: string
          example?: string | null
          notes?: string | null
          audio_url?: string | null
          image_url?: string | null
          part_of_speech?: string | null
          difficulty?: number
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          list_id?: string
          term?: string
          definition?: string
          example?: string | null
          notes?: string | null
          audio_url?: string | null
          image_url?: string | null
          part_of_speech?: string | null
          difficulty?: number
        }
      }
      learning_progress: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          item_id: string
          list_id: string
          status: string
          last_practiced: string | null
          next_review: string | null
          ease_factor: number
          interval: number
          repetitions: number
          correct_streak: number
          incorrect_streak: number
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          item_id: string
          list_id: string
          status: string
          last_practiced?: string | null
          next_review?: string | null
          ease_factor?: number
          interval?: number
          repetitions?: number
          correct_streak?: number
          incorrect_streak?: number
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          item_id?: string
          list_id?: string
          status?: string
          last_practiced?: string | null
          next_review?: string | null
          ease_factor?: number
          interval?: number
          repetitions?: number
          correct_streak?: number
          incorrect_streak?: number
        }
      }
      statistics: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          total_words_learned: number
          total_repetitions: number
          correct_answers: number
          incorrect_answers: number
          daily_stats: Json | null
          weekly_stats: Json | null
          achievements: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          total_words_learned?: number
          total_repetitions?: number
          correct_answers?: number
          incorrect_answers?: number
          daily_stats?: Json | null
          weekly_stats?: Json | null
          achievements?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          total_words_learned?: number
          total_repetitions?: number
          correct_answers?: number
          incorrect_answers?: number
          daily_stats?: Json | null
          weekly_stats?: Json | null
          achievements?: Json | null
        }
      }
      favorites: {
        Row: {
          id: string
          created_at: string
          user_id: string
          item_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          item_id: string
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          item_id?: string
        }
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
  }
}