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
      organizations: {
        Row: {
          id: string
          created_at: string
          name: string
          email: string
          logo_url: string | null
          address: string | null
          phone: string | null
          website: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          email: string
          logo_url?: string | null
          address?: string | null
          phone?: string | null
          website?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          email?: string
          logo_url?: string | null
          address?: string | null
          phone?: string | null
          website?: string | null
        }
      }
      programs: {
        Row: {
          id: string
          created_at: string
          organization_id: string
          title: string
          description: string | null
          start_date: string
          end_date: string
          report_type: 'daily' | 'final'
          cbt_question_count: number
          certificate_template_id: string
          is_active: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          organization_id: string
          title: string
          description?: string | null
          start_date: string
          end_date: string
          report_type: 'daily' | 'final'
          cbt_question_count: number
          certificate_template_id: string
          is_active?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          organization_id?: string
          title?: string
          description?: string | null
          start_date?: string
          end_date?: string
          report_type?: 'daily' | 'final'
          cbt_question_count?: number
          certificate_template_id?: string
          is_active?: boolean
        }
      }
      employees: {
        Row: {
          id: string
          created_at: string
          organization_id: string
          first_name: string
          last_name: string
          email: string
          phone: string | null
          position: string | null
          profile_image_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          organization_id: string
          first_name: string
          last_name: string
          email: string
          phone?: string | null
          position?: string | null
          profile_image_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          organization_id?: string
          first_name?: string
          last_name?: string
          email?: string
          phone?: string | null
          position?: string | null
          profile_image_url?: string | null
        }
      }
      program_employees: {
        Row: {
          id: string
          created_at: string
          program_id: string
          employee_id: string
          status: 'enrolled' | 'completed' | 'failed'
          grade: number | null
          certificate_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          program_id: string
          employee_id: string
          status?: 'enrolled' | 'completed' | 'failed'
          grade?: number | null
          certificate_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          program_id?: string
          employee_id?: string
          status?: 'enrolled' | 'completed' | 'failed'
          grade?: number | null
          certificate_url?: string | null
        }
      }
      reports: {
        Row: {
          id: string
          created_at: string
          program_id: string
          employee_id: string
          title: string
          content: string
          file_url: string | null
          submission_date: string
        }
        Insert: {
          id?: string
          created_at?: string
          program_id: string
          employee_id: string
          title: string
          content: string
          file_url?: string | null
          submission_date?: string
        }
        Update: {
          id?: string
          created_at?: string
          program_id?: string
          employee_id?: string
          title?: string
          content?: string
          file_url?: string | null
          submission_date?: string
        }
      }
      cbt_tests: {
        Row: {
          id: string
          created_at: string
          program_id: string
          employee_id: string
          start_time: string | null
          end_time: string | null
          score: number | null
          total_questions: number
          status: 'pending' | 'in_progress' | 'completed'
        }
        Insert: {
          id?: string
          created_at?: string
          program_id: string
          employee_id: string
          start_time?: string | null
          end_time?: string | null
          score?: number | null
          total_questions: number
          status?: 'pending' | 'in_progress' | 'completed'
        }
        Update: {
          id?: string
          created_at?: string
          program_id?: string
          employee_id?: string
          start_time?: string | null
          end_time?: string | null
          score?: number | null
          total_questions?: number
          status?: 'pending' | 'in_progress' | 'completed'
        }
      }
      cbt_questions: {
        Row: {
          id: string
          created_at: string
          program_id: string
          question: string
          options: Json
          correct_answer: string
        }
        Insert: {
          id?: string
          created_at?: string
          program_id: string
          question: string
          options: Json
          correct_answer: string
        }
        Update: {
          id?: string
          created_at?: string
          program_id?: string
          question?: string
          options?: Json
          correct_answer?: string
        }
      }
      cbt_responses: {
        Row: {
          id: string
          created_at: string
          cbt_test_id: string
          question_id: string
          selected_answer: string
          is_correct: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          cbt_test_id: string
          question_id: string
          selected_answer: string
          is_correct: boolean
        }
        Update: {
          id?: string
          created_at?: string
          cbt_test_id?: string
          question_id?: string
          selected_answer?: string
          is_correct?: boolean
        }
      }
      certificate_templates: {
        Row: {
          id: string
          created_at: string
          name: string
          template_html: string
          preview_image_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          template_html: string
          preview_image_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          template_html?: string
          preview_image_url?: string | null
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