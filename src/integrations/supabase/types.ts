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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      access_log: {
        Row: {
          created_at: string
          device_info: string | null
          email: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          session_id: string | null
          target_path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_info?: string | null
          email?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          session_id?: string | null
          target_path?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_info?: string | null
          email?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          session_id?: string | null
          target_path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      access_log_archive: {
        Row: {
          archived_at: string
          created_at: string
          device_info: string | null
          email: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          session_id: string | null
          target_path: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          created_at: string
          device_info?: string | null
          email?: string | null
          event_type: string
          id: string
          ip_address?: string | null
          metadata?: Json | null
          session_id?: string | null
          target_path?: string | null
          user_id?: string | null
        }
        Update: {
          archived_at?: string
          created_at?: string
          device_info?: string | null
          email?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          session_id?: string | null
          target_path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      account_categories: {
        Row: {
          category_type: string
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_type?: string
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_type?: string
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "account_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          admin_share: number
          created_at: string
          distributions_amount: number
          fiscal_year: string
          fiscal_year_id: string
          id: string
          net_after_expenses: number
          net_after_vat: number
          total_expenses: number
          total_income: number
          updated_at: string
          vat_amount: number
          waqf_corpus_manual: number
          waqf_corpus_previous: number
          waqf_revenue: number
          waqif_share: number
          zakat_amount: number
        }
        ComputedFields: never
        Insert: {
          admin_share?: number
          created_at?: string
          distributions_amount?: number
          fiscal_year: string
          fiscal_year_id: string
          id?: string
          net_after_expenses?: number
          net_after_vat?: number
          total_expenses?: number
          total_income?: number
          updated_at?: string
          vat_amount?: number
          waqf_corpus_manual?: number
          waqf_corpus_previous?: number
          waqf_revenue?: number
          waqif_share?: number
          zakat_amount?: number
        }
        Update: {
          admin_share?: number
          created_at?: string
          distributions_amount?: number
          fiscal_year?: string
          fiscal_year_id?: string
          id?: string
          net_after_expenses?: number
          net_after_vat?: number
          total_expenses?: number
          total_income?: number
          updated_at?: string
          vat_amount?: number
          waqf_corpus_manual?: number
          waqf_corpus_previous?: number
          waqf_revenue?: number
          waqif_share?: number
          zakat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "accounts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: true
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: true
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      advance_carryforward: {
        Row: {
          amount: number
          beneficiary_id: string
          created_at: string
          from_fiscal_year_id: string
          id: string
          notes: string | null
          status: string
          to_fiscal_year_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          beneficiary_id: string
          created_at?: string
          from_fiscal_year_id: string
          id?: string
          notes?: string | null
          status?: string
          to_fiscal_year_id?: string | null
        }
        Update: {
          amount?: number
          beneficiary_id?: string
          created_at?: string
          from_fiscal_year_id?: string
          id?: string
          notes?: string | null
          status?: string
          to_fiscal_year_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "advance_carryforward_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_carryforward_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_carryforward_from_fiscal_year_id_fkey"
            columns: ["from_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_carryforward_from_fiscal_year_id_fkey"
            columns: ["from_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "advance_carryforward_to_fiscal_year_id_fkey"
            columns: ["to_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_carryforward_to_fiscal_year_id_fkey"
            columns: ["to_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      advance_requests: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          beneficiary_id: string
          created_at: string
          fiscal_year_id: string
          id: string
          paid_at: string | null
          reason: string | null
          rejection_reason: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          beneficiary_id: string
          created_at?: string
          fiscal_year_id: string
          id?: string
          paid_at?: string | null
          reason?: string | null
          rejection_reason?: string | null
          status?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          beneficiary_id?: string
          created_at?: string
          fiscal_year_id?: string
          id?: string
          paid_at?: string | null
          reason?: string | null
          rejection_reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_requests_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_requests_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      alert_incidents: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          created_at: string
          first_seen_at: string
          id: string
          last_seen_at: string
          notified_at: string | null
          occurrences: number
          resolved_at: string | null
          resolved_by: string | null
          rule_code: string
          sample_metadata: NonNullable<Json>
          severity: string
          status: string
          summary: string
          target_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          notified_at?: string | null
          occurrences?: number
          resolved_at?: string | null
          resolved_by?: string | null
          rule_code: string
          sample_metadata?: NonNullable<Json>
          severity?: string
          status?: string
          summary?: string
          target_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          notified_at?: string | null
          occurrences?: number
          resolved_at?: string | null
          resolved_by?: string | null
          rule_code?: string
          sample_metadata?: NonNullable<Json>
          severity?: string
          status?: string
          summary?: string
          target_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_incidents_rule_code_fkey"
            columns: ["rule_code"]
            isOneToOne: false
            referencedRelation: "alert_rules"
            referencedColumns: ["code"]
          },
        ]
      }
      alert_rules: {
        Row: {
          code: string
          cooldown_minutes: number
          created_at: string
          event_type: string
          id: string
          is_active: boolean
          match_pattern: string | null
          name: string
          notify_email: boolean
          notify_in_app: boolean
          severity: string
          threshold_count: number
          updated_at: string
          window_minutes: number
        }
        ComputedFields: never
        Insert: {
          code: string
          cooldown_minutes?: number
          created_at?: string
          event_type?: string
          id?: string
          is_active?: boolean
          match_pattern?: string | null
          name: string
          notify_email?: boolean
          notify_in_app?: boolean
          severity?: string
          threshold_count?: number
          updated_at?: string
          window_minutes?: number
        }
        Update: {
          code?: string
          cooldown_minutes?: number
          created_at?: string
          event_type?: string
          id?: string
          is_active?: boolean
          match_pattern?: string | null
          name?: string
          notify_email?: boolean
          notify_in_app?: boolean
          severity?: string
          threshold_count?: number
          updated_at?: string
          window_minutes?: number
        }
        Relationships: []
      }
      annual_report_items: {
        Row: {
          content: string
          created_at: string
          fiscal_year_id: string
          id: string
          property_id: string | null
          section_type: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          fiscal_year_id: string
          id?: string
          property_id?: string | null
          section_type?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          fiscal_year_id?: string
          id?: string
          property_id?: string | null
          section_type?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "annual_report_items_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "annual_report_items_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "annual_report_items_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      annual_report_status: {
        Row: {
          created_at: string
          fiscal_year_id: string
          id: string
          published_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fiscal_year_id: string
          id?: string
          published_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          fiscal_year_id?: string
          id?: string
          published_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "annual_report_status_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: true
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "annual_report_status_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: true
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      app_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      archived_documents: {
        Row: {
          category: string
          created_at: string
          description: string | null
          document_date: string | null
          file_size_bytes: number
          id: string
          is_published: boolean
          mime_type: string
          storage_path: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          document_date?: string | null
          file_size_bytes: number
          id?: string
          is_published?: boolean
          mime_type?: string
          storage_path: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          document_date?: string | null
          file_size_bytes?: number
          id?: string
          is_published?: boolean
          mime_type?: string
          storage_path?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          operation: string
          record_id: string | null
          table_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation: string
          record_id?: string | null
          table_name: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation?: string
          record_id?: string | null
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      beneficiaries: {
        Row: {
          bank_account: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          national_id: string | null
          notes: string | null
          phone: string | null
          share_percentage: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bank_account?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          national_id?: string | null
          notes?: string | null
          phone?: string | null
          share_percentage: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bank_account?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          national_id?: string | null
          notes?: string | null
          phone?: string | null
          share_percentage?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      blocked_ips: {
        Row: {
          auto_blocked: boolean
          blocked_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          incident_count: number
          ip_address: string
          last_email: string | null
          last_event_type: string | null
          metadata: NonNullable<Json>
          reason: string
          released_at: string | null
          released_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_blocked?: boolean
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          incident_count?: number
          ip_address: string
          last_email?: string | null
          last_event_type?: string | null
          metadata?: NonNullable<Json>
          reason: string
          released_at?: string | null
          released_by?: string | null
          updated_at?: string
        }
        Update: {
          auto_blocked?: boolean
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          incident_count?: number
          ip_address?: string
          last_email?: string | null
          last_event_type?: string | null
          metadata?: NonNullable<Json>
          reason?: string
          released_at?: string | null
          released_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contract_documents: {
        Row: {
          archive_reason: string | null
          archived_at: string | null
          contract_id: string
          created_at: string
          doc_type: string
          documented_at: string | null
          ejar_end_date: string | null
          ejar_number: string | null
          ejar_start_date: string | null
          file_name: string
          file_size_bytes: number
          id: string
          is_current: boolean
          mime_type: string
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived_at?: string | null
          contract_id: string
          created_at?: string
          doc_type?: string
          documented_at?: string | null
          ejar_end_date?: string | null
          ejar_number?: string | null
          ejar_start_date?: string | null
          file_name: string
          file_size_bytes?: number
          id?: string
          is_current?: boolean
          mime_type: string
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          archive_reason?: string | null
          archived_at?: string | null
          contract_id?: string
          created_at?: string
          doc_type?: string
          documented_at?: string | null
          ejar_end_date?: string | null
          ejar_number?: string | null
          ejar_start_date?: string | null
          file_name?: string
          file_size_bytes?: number
          id?: string
          is_current?: boolean
          mime_type?: string
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_documents_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_documents_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_fiscal_allocations: {
        Row: {
          allocated_amount: number
          allocated_payments: number
          contract_id: string
          created_at: string
          fiscal_year_id: string
          id: string
          period_end: string
          period_start: string
        }
        ComputedFields: never
        Insert: {
          allocated_amount?: number
          allocated_payments?: number
          contract_id: string
          created_at?: string
          fiscal_year_id: string
          id?: string
          period_end: string
          period_start: string
        }
        Update: {
          allocated_amount?: number
          allocated_payments?: number
          contract_id?: string
          created_at?: string
          fiscal_year_id?: string
          id?: string
          period_end?: string
          period_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_fiscal_allocations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_fiscal_allocations_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_fiscal_allocations_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_fiscal_allocations_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      contracts: {
        Row: {
          contract_number: string
          created_at: string
          end_date: string
          fiscal_year_id: string
          id: string
          notes: string | null
          payment_amount: number | null
          payment_count: number
          payment_type: string
          property_id: string
          rent_amount: number
          start_date: string
          status: string
          tenant_building: string | null
          tenant_city: string | null
          tenant_crn: string | null
          tenant_district: string | null
          tenant_id_number: string | null
          tenant_id_type: string | null
          tenant_name: string
          tenant_postal_code: string | null
          tenant_street: string | null
          tenant_tax_number: string | null
          unit_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contract_number: string
          created_at?: string
          end_date: string
          fiscal_year_id: string
          id?: string
          notes?: string | null
          payment_amount?: number | null
          payment_count?: number
          payment_type?: string
          property_id: string
          rent_amount: number
          start_date: string
          status?: string
          tenant_building?: string | null
          tenant_city?: string | null
          tenant_crn?: string | null
          tenant_district?: string | null
          tenant_id_number?: string | null
          tenant_id_type?: string | null
          tenant_name: string
          tenant_postal_code?: string | null
          tenant_street?: string | null
          tenant_tax_number?: string | null
          unit_id?: string | null
          updated_at?: string
        }
        Update: {
          contract_number?: string
          created_at?: string
          end_date?: string
          fiscal_year_id?: string
          id?: string
          notes?: string | null
          payment_amount?: number | null
          payment_count?: number
          payment_type?: string
          property_id?: string
          rent_amount?: number
          start_date?: string
          status?: string
          tenant_building?: string | null
          tenant_city?: string | null
          tenant_crn?: string | null
          tenant_district?: string | null
          tenant_id_number?: string | null
          tenant_id_type?: string | null
          tenant_name?: string
          tenant_postal_code?: string | null
          tenant_street?: string | null
          tenant_tax_number?: string | null
          unit_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "contracts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          participant_id: string | null
          status: string
          subject: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          participant_id?: string | null
          status?: string
          subject?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          participant_id?: string | null
          status?: string
          subject?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      disbursement_vouchers: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string
          expense_id: string
          fiscal_year_id: string
          id: string
          payment_method: Database["public"]["Enums"]["voucher_payment_method"]
          pdf_path: string | null
          recipient_id_number: string | null
          recipient_name: string
          recipient_phone: string | null
          signature_data: string | null
          status: Database["public"]["Enums"]["voucher_status"]
          transfer_reference: string | null
          updated_at: string
          void_reason: string | null
          voided_at: string | null
          voucher_number: string
          work_description: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by: string
          expense_id: string
          fiscal_year_id: string
          id?: string
          payment_method?: Database["public"]["Enums"]["voucher_payment_method"]
          pdf_path?: string | null
          recipient_id_number?: string | null
          recipient_name: string
          recipient_phone?: string | null
          signature_data?: string | null
          status?: Database["public"]["Enums"]["voucher_status"]
          transfer_reference?: string | null
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voucher_number: string
          work_description: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          expense_id?: string
          fiscal_year_id?: string
          id?: string
          payment_method?: Database["public"]["Enums"]["voucher_payment_method"]
          pdf_path?: string | null
          recipient_id_number?: string | null
          recipient_name?: string
          recipient_phone?: string | null
          signature_data?: string | null
          status?: Database["public"]["Enums"]["voucher_status"]
          transfer_reference?: string | null
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voucher_number?: string
          work_description?: string
        }
        Relationships: []
      }
      distributions: {
        Row: {
          account_id: string
          amount: number
          beneficiary_id: string
          created_at: string
          date: string
          fiscal_year_id: string
          id: string
          paid_at: string | null
          payment_method: string | null
          payment_reference: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          beneficiary_id: string
          created_at?: string
          date: string
          fiscal_year_id: string
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          status?: string
        }
        Update: {
          account_id?: string
          amount?: number
          beneficiary_id?: string
          created_at?: string
          date?: string
          fiscal_year_id?: string
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "distributions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      expense_budgets: {
        Row: {
          budget_amount: number
          created_at: string
          expense_type: string
          fiscal_year_id: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_amount?: number
          created_at?: string
          expense_type: string
          fiscal_year_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          budget_amount?: number
          created_at?: string
          expense_type?: string
          fiscal_year_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_budgets_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_budgets_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          created_at: string
          date: string
          description: string | null
          expense_type: string
          fiscal_year_id: string
          id: string
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          date: string
          description?: string | null
          expense_type: string
          fiscal_year_id: string
          id?: string
          property_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          description?: string | null
          expense_type?: string
          fiscal_year_id?: string
          id?: string
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "expenses_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      file_access_grants: {
        Row: {
          bucket_id: string
          created_at: string
          created_by: string | null
          effect: string
          expires_at: string | null
          id: string
          notes: string | null
          object_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_id: string
          created_at?: string
          created_by?: string | null
          effect?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          object_path: string
          user_id: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          created_by?: string | null
          effect?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          object_path?: string
          user_id?: string
        }
        Relationships: []
      }
      file_access_rules: {
        Row: {
          bucket_id: string
          can_delete: boolean
          can_download: boolean
          can_read: boolean
          can_upload: boolean
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bucket_id: string
          can_delete?: boolean
          can_download?: boolean
          can_read?: boolean
          can_upload?: boolean
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bucket_id?: string
          can_delete?: boolean
          can_download?: boolean
          can_read?: boolean
          can_upload?: boolean
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      file_category_rules: {
        Row: {
          bucket_id: string
          can_delete: boolean
          can_download: boolean
          can_read: boolean
          can_upload: boolean
          category: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bucket_id?: string
          can_delete?: boolean
          can_download?: boolean
          can_read?: boolean
          can_upload?: boolean
          category: string
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bucket_id?: string
          can_delete?: boolean
          can_download?: boolean
          can_read?: boolean
          can_upload?: boolean
          category?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      fiscal_closure_summaries: {
        Row: {
          closed_at: string
          closed_by: string | null
          fiscal_year_id: string
          id: string
          next_fiscal_year_id: string
          overdue_amount: number
          overdue_count: number
          upcoming_amount: number
          upcoming_count: number
        }
        ComputedFields: never
        Insert: {
          closed_at?: string
          closed_by?: string | null
          fiscal_year_id: string
          id?: string
          next_fiscal_year_id: string
          overdue_amount: number
          overdue_count: number
          upcoming_amount: number
          upcoming_count: number
        }
        Update: {
          closed_at?: string
          closed_by?: string | null
          fiscal_year_id?: string
          id?: string
          next_fiscal_year_id?: string
          overdue_amount?: number
          overdue_count?: number
          upcoming_amount?: number
          upcoming_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_closure_summaries_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_closure_summaries_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "fiscal_closure_summaries_next_fiscal_year_id_fkey"
            columns: ["next_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_closure_summaries_next_fiscal_year_id_fkey"
            columns: ["next_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      fiscal_years: {
        Row: {
          created_at: string
          end_date: string
          id: string
          label: string
          published: boolean
          start_date: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          label: string
          published?: boolean
          start_date: string
          status?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          label?: string
          published?: boolean
          start_date?: string
          status?: string
        }
        Relationships: []
      }
      income: {
        Row: {
          amount: number
          contract_id: string | null
          created_at: string
          date: string
          fiscal_year_id: string
          id: string
          notes: string | null
          payment_invoice_id: string | null
          property_id: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          contract_id?: string | null
          created_at?: string
          date: string
          fiscal_year_id: string
          id?: string
          notes?: string | null
          payment_invoice_id?: string | null
          property_id?: string | null
          source: string
        }
        Update: {
          amount?: number
          contract_id?: string | null
          created_at?: string
          date?: string
          fiscal_year_id?: string
          id?: string
          notes?: string | null
          payment_invoice_id?: string | null
          property_id?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "income_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "income_payment_invoice_id_fkey"
            columns: ["payment_invoice_id"]
            isOneToOne: false
            referencedRelation: "payment_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "income_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_carry_events: {
        Row: {
          carried_at: string
          carried_by: string | null
          from_fiscal_year_id: string
          id: string
          invoice_id: string
          outstanding_amount: number
          to_fiscal_year_id: string
          was_overdue: boolean
        }
        ComputedFields: never
        Insert: {
          carried_at?: string
          carried_by?: string | null
          from_fiscal_year_id: string
          id?: string
          invoice_id: string
          outstanding_amount: number
          to_fiscal_year_id: string
          was_overdue: boolean
        }
        Update: {
          carried_at?: string
          carried_by?: string | null
          from_fiscal_year_id?: string
          id?: string
          invoice_id?: string
          outstanding_amount?: number
          to_fiscal_year_id?: string
          was_overdue?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "invoice_carry_events_from_fiscal_year_id_fkey"
            columns: ["from_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_carry_events_from_fiscal_year_id_fkey"
            columns: ["from_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "invoice_carry_events_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "payment_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_carry_events_to_fiscal_year_id_fkey"
            columns: ["to_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_carry_events_to_fiscal_year_id_fkey"
            columns: ["to_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      invoice_chain: {
        Row: {
          created_at: string | null
          icv: number
          id: string
          invoice_hash: string
          invoice_id: string
          previous_hash: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          icv: number
          id?: string
          invoice_hash: string
          invoice_id: string
          previous_hash?: string
          source_table?: string
        }
        Update: {
          created_at?: string | null
          icv?: number
          id?: string
          invoice_hash?: string
          invoice_id?: string
          previous_hash?: string
          source_table?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          created_at: string
          id: string
          invoice_id: string
          invoice_source: string
          item_name: string
          line_total: number
          quantity: number
          sort_order: number
          unit_price: number
          vat_amount: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_id: string
          invoice_source?: string
          item_name: string
          line_total?: number
          quantity?: number
          sort_order?: number
          unit_price?: number
          vat_amount?: number
          vat_rate?: number
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string
          invoice_source?: string
          item_name?: string
          line_total?: number
          quantity?: number
          sort_order?: number
          unit_price?: number
          vat_amount?: number
          vat_rate?: number
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          amount_excluding_vat: number | null
          contract_id: string | null
          created_at: string
          date: string
          description: string | null
          expense_id: string | null
          file_name: string | null
          file_path: string | null
          fiscal_year_id: string
          icv: number | null
          id: string
          invoice_hash: string | null
          invoice_number: string | null
          invoice_type: string
          property_id: string | null
          status: string
          updated_at: string
          vat_amount: number
          vat_rate: number
          zatca_status: string | null
          zatca_uuid: string | null
          zatca_xml: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          amount_excluding_vat?: number | null
          contract_id?: string | null
          created_at?: string
          date?: string
          description?: string | null
          expense_id?: string | null
          file_name?: string | null
          file_path?: string | null
          fiscal_year_id: string
          icv?: number | null
          id?: string
          invoice_hash?: string | null
          invoice_number?: string | null
          invoice_type: string
          property_id?: string | null
          status?: string
          updated_at?: string
          vat_amount?: number
          vat_rate?: number
          zatca_status?: string | null
          zatca_uuid?: string | null
          zatca_xml?: string | null
        }
        Update: {
          amount?: number
          amount_excluding_vat?: number | null
          contract_id?: string | null
          created_at?: string
          date?: string
          description?: string | null
          expense_id?: string | null
          file_name?: string | null
          file_path?: string | null
          fiscal_year_id?: string
          icv?: number | null
          id?: string
          invoice_hash?: string | null
          invoice_number?: string | null
          invoice_type?: string
          property_id?: string | null
          status?: string
          updated_at?: string
          vat_amount?: number
          vat_rate?: number
          zatca_status?: string | null
          zatca_uuid?: string | null
          zatca_xml?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "invoices_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      issued_documents: {
        Row: {
          content_hash: string | null
          doc_number: string
          doc_type: string
          fiscal_year_id: string | null
          id: string
          issued_at: string
          issued_by: string | null
          page_count: number | null
          source_id: string | null
          status: string
          verification_code: string
        }
        ComputedFields: never
        Insert: {
          content_hash?: string | null
          doc_number: string
          doc_type: string
          fiscal_year_id?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          page_count?: number | null
          source_id?: string | null
          status?: string
          verification_code?: string
        }
        Update: {
          content_hash?: string | null
          doc_number?: string
          doc_type?: string
          fiscal_year_id?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          page_count?: number | null
          source_id?: string | null
          status?: string
          verification_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "issued_documents_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issued_documents_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      official_letters: {
        Row: {
          body: string
          created_at: string
          doc_number: string | null
          id: string
          issued_by: string | null
          letter_type: string
          recipient: string
          status: string
          subject: string
          verification_code: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          doc_number?: string | null
          id?: string
          issued_by?: string | null
          letter_type: string
          recipient: string
          status?: string
          subject: string
          verification_code?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          doc_number?: string | null
          id?: string
          issued_by?: string | null
          letter_type?: string
          recipient?: string
          status?: string
          subject?: string
          verification_code?: string | null
        }
        Relationships: []
      }
      payment_invoices: {
        Row: {
          amount: number
          collection_changed_at: string | null
          collection_changed_by: string | null
          collection_reason: string | null
          collection_status: string
          contract_id: string
          created_at: string
          due_date: string
          file_path: string | null
          fiscal_year_id: string | null
          icv: number | null
          id: string
          invoice_hash: string | null
          invoice_number: string
          invoice_type: string | null
          notes: string | null
          origin_fiscal_year_id: string | null
          paid_amount: number | null
          paid_date: string | null
          payment_number: number
          status: string
          updated_at: string
          vat_amount: number
          vat_rate: number
          zatca_status: string | null
          zatca_uuid: string | null
          zatca_xml: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          collection_changed_at?: string | null
          collection_changed_by?: string | null
          collection_reason?: string | null
          collection_status?: string
          contract_id: string
          created_at?: string
          due_date: string
          file_path?: string | null
          fiscal_year_id?: string | null
          icv?: number | null
          id?: string
          invoice_hash?: string | null
          invoice_number: string
          invoice_type?: string | null
          notes?: string | null
          origin_fiscal_year_id?: string | null
          paid_amount?: number | null
          paid_date?: string | null
          payment_number?: number
          status?: string
          updated_at?: string
          vat_amount?: number
          vat_rate?: number
          zatca_status?: string | null
          zatca_uuid?: string | null
          zatca_xml?: string | null
        }
        Update: {
          amount?: number
          collection_changed_at?: string | null
          collection_changed_by?: string | null
          collection_reason?: string | null
          collection_status?: string
          contract_id?: string
          created_at?: string
          due_date?: string
          file_path?: string | null
          fiscal_year_id?: string | null
          icv?: number | null
          id?: string
          invoice_hash?: string | null
          invoice_number?: string
          invoice_type?: string | null
          notes?: string | null
          origin_fiscal_year_id?: string | null
          paid_amount?: number | null
          paid_date?: string | null
          payment_number?: number
          status?: string
          updated_at?: string
          vat_amount?: number
          vat_rate?: number
          zatca_status?: string | null
          zatca_uuid?: string | null
          zatca_xml?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_invoices_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_invoices_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_invoices_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_invoices_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "payment_invoices_origin_fiscal_year_id_fkey"
            columns: ["origin_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_invoices_origin_fiscal_year_id_fkey"
            columns: ["origin_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      properties: {
        Row: {
          area: number
          created_at: string
          description: string | null
          id: string
          location: string
          property_number: string
          property_type: string
          updated_at: string
          vat_exempt: boolean
        }
        ComputedFields: never
        Insert: {
          area: number
          created_at?: string
          description?: string | null
          id?: string
          location: string
          property_number: string
          property_type: string
          updated_at?: string
          vat_exempt?: boolean
        }
        Update: {
          area?: number
          created_at?: string
          description?: string | null
          id?: string
          location?: string
          property_number?: string
          property_type?: string
          updated_at?: string
          vat_exempt?: boolean
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      receipt_vouchers: {
        Row: {
          amount: number
          contract_id: string
          created_at: string
          created_by: string | null
          fiscal_year_id: string | null
          id: string
          paid_date: string
          payment_invoice_id: string
          payment_method: string
          receipt_number: string
          status: string
          verification_code: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          contract_id: string
          created_at?: string
          created_by?: string | null
          fiscal_year_id?: string | null
          id?: string
          paid_date: string
          payment_invoice_id: string
          payment_method?: string
          receipt_number: string
          status?: string
          verification_code?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          contract_id?: string
          created_at?: string
          created_by?: string | null
          fiscal_year_id?: string | null
          id?: string
          paid_date?: string
          payment_invoice_id?: string
          payment_method?: string
          receipt_number?: string
          status?: string
          verification_code?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receipt_vouchers_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipt_vouchers_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      support_ticket_events: {
        Row: {
          actor_id: string | null
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          note: string | null
          ticket_id: string
          to_status: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          note?: string | null
          ticket_id: string
          to_status?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          note?: string | null
          ticket_id?: string
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_replies: {
        Row: {
          content: string
          created_at: string
          id: string
          is_internal: boolean
          sender_id: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_internal?: boolean
          sender_id: string
          ticket_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          sender_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_replies_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          created_at: string
          created_by: string
          description: string
          id: string
          priority: string
          rating: number | null
          rating_comment: string | null
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          ticket_number: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          created_by: string
          description?: string
          id?: string
          priority?: string
          rating?: number | null
          rating_comment?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          ticket_number?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          priority?: string
          rating?: number | null
          rating_comment?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          ticket_number?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tenant_payments: {
        Row: {
          contract_id: string
          created_at: string
          id: string
          notes: string | null
          paid_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contract_id: string
          created_at?: string
          id?: string
          notes?: string | null
          paid_months?: number
          updated_at?: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          paid_months?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_payments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: true
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_payments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: true
            referencedRelation: "contracts_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          area: number | null
          created_at: string
          floor: string | null
          id: string
          notes: string | null
          property_id: string
          status: string
          unit_number: string
          unit_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: number | null
          created_at?: string
          floor?: string | null
          id?: string
          notes?: string | null
          property_id: string
          status?: string
          unit_number: string
          unit_type?: string
          updated_at?: string
        }
        Update: {
          area?: number | null
          created_at?: string
          floor?: string | null
          id?: string
          notes?: string | null
          property_id?: string
          status?: string
          unit_number?: string
          unit_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waqf_bank_account: {
        Row: {
          account_holder: string
          account_number: string | null
          balance_as_of: string | null
          balance_source: string
          bank_name: string
          created_at: string
          iban: string | null
          id: string
          notes: string | null
          recorded_balance: number
          singleton: boolean
          source_fiscal_year_id: string | null
          statement_visible_to_beneficiaries: boolean
          updated_at: string
          updated_by: string | null
          visible_to_beneficiaries: boolean
        }
        ComputedFields: never
        Insert: {
          account_holder?: string
          account_number?: string | null
          balance_as_of?: string | null
          balance_source?: string
          bank_name?: string
          created_at?: string
          iban?: string | null
          id?: string
          notes?: string | null
          recorded_balance?: number
          singleton?: boolean
          source_fiscal_year_id?: string | null
          statement_visible_to_beneficiaries?: boolean
          updated_at?: string
          updated_by?: string | null
          visible_to_beneficiaries?: boolean
        }
        Update: {
          account_holder?: string
          account_number?: string | null
          balance_as_of?: string | null
          balance_source?: string
          bank_name?: string
          created_at?: string
          iban?: string | null
          id?: string
          notes?: string | null
          recorded_balance?: number
          singleton?: boolean
          source_fiscal_year_id?: string | null
          statement_visible_to_beneficiaries?: boolean
          updated_at?: string
          updated_by?: string | null
          visible_to_beneficiaries?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "waqf_bank_account_source_fiscal_year_id_fkey"
            columns: ["source_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waqf_bank_account_source_fiscal_year_id_fkey"
            columns: ["source_fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      waqf_bank_balance_log: {
        Row: {
          changed_by: string | null
          created_at: string
          fiscal_year_id: string | null
          id: string
          new_balance: number
          note: string | null
          previous_balance: number | null
          source: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          fiscal_year_id?: string | null
          id?: string
          new_balance: number
          note?: string | null
          previous_balance?: number | null
          source: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          fiscal_year_id?: string | null
          id?: string
          new_balance?: number
          note?: string | null
          previous_balance?: number | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "waqf_bank_balance_log_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waqf_bank_balance_log_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
        ]
      }
      waqf_bank_statements: {
        Row: {
          created_at: string
          file_name: string
          file_size_bytes: number
          id: string
          is_current: boolean
          mime_type: string
          notes: string | null
          statement_date: string | null
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size_bytes?: number
          id?: string
          is_current?: boolean
          mime_type: string
          notes?: string | null
          statement_date?: string | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size_bytes?: number
          id?: string
          is_current?: boolean
          mime_type?: string
          notes?: string | null
          statement_date?: string | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      waqf_bylaws: {
        Row: {
          chapter_number: number | null
          chapter_title: string | null
          content: string
          created_at: string
          id: string
          is_visible: boolean
          part_number: number
          part_title: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_number?: number | null
          chapter_title?: string | null
          content?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          part_number: number
          part_title: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          chapter_number?: number | null
          chapter_title?: string | null
          content?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          part_number?: number
          part_title?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      webauthn_challenges: {
        Row: {
          challenge: string
          created_at: string
          id: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          challenge: string
          created_at?: string
          id?: string
          type: string
          user_id?: string | null
        }
        Update: {
          challenge?: string
          created_at?: string
          id?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      webauthn_credentials: {
        Row: {
          counter: number
          created_at: string
          credential_id: string
          device_name: string | null
          id: string
          public_key: string
          transports: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          counter?: number
          created_at?: string
          credential_id: string
          device_name?: string | null
          id?: string
          public_key: string
          transports?: string[] | null
          user_id: string
        }
        Update: {
          counter?: number
          created_at?: string
          credential_id?: string
          device_name?: string | null
          id?: string
          public_key?: string
          transports?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      zatca_certificates: {
        Row: {
          certificate: string
          certificate_type: string
          created_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          private_key: string
          request_id: string | null
          zatca_secret: string | null
        }
        ComputedFields: never
        Insert: {
          certificate: string
          certificate_type: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          private_key: string
          request_id?: string | null
          zatca_secret?: string | null
        }
        Update: {
          certificate?: string
          certificate_type?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          private_key?: string
          request_id?: string | null
          zatca_secret?: string | null
        }
        Relationships: []
      }
      zatca_operation_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          invoice_id: string | null
          operation_type: string
          request_summary: Json | null
          response_summary: Json | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          operation_type: string
          request_summary?: Json | null
          response_summary?: Json | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          operation_type?: string
          request_summary?: Json | null
          response_summary?: Json | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      beneficiaries_safe: {
        Row: {
          bank_account: string | null
          created_at: string | null
          email: string | null
          id: string | null
          name: string | null
          national_id: string | null
          notes: string | null
          phone: string | null
          share_percentage: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      contracts_safe: {
        Row: {
          contract_number: string | null
          created_at: string | null
          end_date: string | null
          fiscal_year_id: string | null
          id: string | null
          notes: string | null
          payment_amount: number | null
          payment_count: number | null
          payment_type: string | null
          property_id: string | null
          rent_amount: number | null
          start_date: string | null
          status: string | null
          tenant_building: string | null
          tenant_city: string | null
          tenant_crn: string | null
          tenant_district: string | null
          tenant_id_number: string | null
          tenant_id_type: string | null
          tenant_name: string | null
          tenant_postal_code: string | null
          tenant_street: string | null
          tenant_tax_number: string | null
          unit_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contracts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "fiscal_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_fiscal_year_id_fkey"
            columns: ["fiscal_year_id"]
            isOneToOne: false
            referencedRelation: "v_fiscal_year_summary"
            referencedColumns: ["fiscal_year_id"]
          },
          {
            foreignKeyName: "contracts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      disbursement_vouchers_public: {
        Row: {
          amount: number | null
          approved_at: string | null
          created_at: string | null
          expense_id: string | null
          fiscal_year_id: string | null
          id: string | null
          payment_method:
            | Database["public"]["Enums"]["voucher_payment_method"]
            | null
          pdf_path: string | null
          recipient_name: string | null
          status: Database["public"]["Enums"]["voucher_status"] | null
          voucher_number: string | null
          work_description: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          created_at?: string | null
          expense_id?: string | null
          fiscal_year_id?: string | null
          id?: string | null
          payment_method?:
            | Database["public"]["Enums"]["voucher_payment_method"]
            | null
          pdf_path?: string | null
          recipient_name?: string | null
          status?: Database["public"]["Enums"]["voucher_status"] | null
          voucher_number?: string | null
          work_description?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          created_at?: string | null
          expense_id?: string | null
          fiscal_year_id?: string | null
          id?: string | null
          payment_method?:
            | Database["public"]["Enums"]["voucher_payment_method"]
            | null
          pdf_path?: string | null
          recipient_name?: string | null
          status?: Database["public"]["Enums"]["voucher_status"] | null
          voucher_number?: string | null
          work_description?: string | null
        }
        Relationships: []
      }
      v_fiscal_year_summary: {
        Row: {
          distribution_count: number | null
          end_date: string | null
          expense_count: number | null
          fiscal_year_id: string | null
          income_count: number | null
          label: string | null
          net_balance: number | null
          paid_invoices: number | null
          pending_invoices: number | null
          start_date: string | null
          status: string | null
          total_distributed: number | null
          total_expenses: number | null
          total_income: number | null
          total_invoiced: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      zatca_certificates_safe: {
        Row: {
          certificate_type: string | null
          created_at: string | null
          expires_at: string | null
          id: string | null
          is_active: boolean | null
          request_id: string | null
        }
        ComputedFields: never
        Insert: {
          certificate_type?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_active?: boolean | null
          request_id?: string | null
        }
        Update: {
          certificate_type?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_active?: boolean | null
          request_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accountant_section_allowed: {
        Args: { _section: string }
        Returns: boolean
      }
      admin_active_sessions: {
        Args: { p_minutes?: number }
        Returns: {
          current_path: string
          device_info: string
          display_name: string
          email: string
          events: number
          ip_address: string
          last_activity: string
          roles: string
          session_id: string
          user_id: string
        }[]
      }
      admin_block_ip: {
        Args: { p_hours?: number; p_ip: string; p_reason?: string }
        Returns: undefined
      }
      admin_blocked_ips: {
        Args: Record<PropertyKey, never>
        Returns: {
          auto_blocked: boolean
          created_at: string
          distinct_emails: number
          expires_at: string
          id: string
          incident_count: number
          ip_address: string
          is_active: boolean
          last_email: string
          last_event_type: string
          reason: string
          recent_events: number
          released_at: string
          updated_at: string
        }[]
      }
      admin_db_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_edge_functions_stats: { Args: { p_hours?: number }; Returns: Json }
      admin_intrusion_summary: { Args: { p_hours?: number }; Returns: Json }
      admin_recent_role_changes: {
        Args: { p_hours?: number }
        Returns: {
          created_at: string
          id: string
          new_data: Json
          old_data: Json
          operation: string
          record_id: string
          user_id: string
        }[]
      }
      admin_unblock_ip: { Args: { p_ip: string }; Returns: undefined }
      admin_user_activity_summary: {
        Args: { p_days?: number }
        Returns: {
          display_name: string
          distinct_paths: number
          email: string
          errors: number
          first_seen: string
          last_path: string
          last_seen: string
          page_views: number
          roles: string
          sessions: number
          total_seconds: number
          user_id: string
        }[]
      }
      admin_user_timeline: {
        Args: { p_days?: number; p_limit?: number; p_user_id: string }
        Returns: {
          detail: string
          device_info: string
          event_type: string
          ip_address: string
          occurred_at: string
          session_id: string
          source: string
          target_path: string
        }[]
      }
      allocate_icv_and_chain:
        | {
            Args: { p_invoice_hash: string; p_invoice_id: string }
            Returns: Json
          }
        | {
            Args: {
              p_invoice_hash: string
              p_invoice_id: string
              p_source_table?: string
            }
            Returns: Json
          }
      approve_disbursement_voucher: {
        Args: { p_voucher_id: string }
        Returns: undefined
      }
      assert_fiscal_year_open: {
        Args: { p_fiscal_year_id: string }
        Returns: undefined
      }
      audit_ejar_issues: { Args: { p_fiscal_year_id: string }; Returns: Json }
      audit_log_actors: {
        Args: { p_user_ids: string[] }
        Returns: {
          email: string
          role: string
          user_id: string
        }[]
      }
      audit_reconciliation: {
        Args: { p_fiscal_year_id: string }
        Returns: Json
      }
      bank_section_visible: { Args: { _user_id: string }; Returns: boolean }
      bank_statement_visible: { Args: { _user_id: string }; Returns: boolean }
      bylaws_published: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_access_file: {
        Args: {
          _action: string
          _bucket: string
          _path: string
          _user_id: string
        }
        Returns: boolean
      }
      check_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      cleanup_expired_challenges: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_pending_invoice_chain: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      clear_client_error_logs: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      clear_zatca_otp: { Args: Record<PropertyKey, never>; Returns: undefined }
      close_fiscal_year: {
        Args: {
          p_account_data: Json
          p_fiscal_year_id: string
          p_waqf_corpus_manual?: number
        }
        Returns: Json
      }
      close_fiscal_year_with_summary: {
        Args: {
          p_account_data: Json
          p_fiscal_year_id: string
          p_waqf_corpus_manual?: number
        }
        Returns: Json
      }
      close_or_reopen_own_ticket: {
        Args: { p_action: string; p_id: string; p_reason?: string }
        Returns: undefined
      }
      commit_icv_chain: {
        Args: {
          p_icv: number
          p_invoice_hash: string
          p_invoice_id: string
          p_previous_hash: string
          p_source_table?: string
        }
        Returns: undefined
      }
      confirm_distribution_delivery: {
        Args: {
          p_ids: string[]
          p_method: string
          p_paid_at: string
          p_reference?: string
        }
        Returns: number
      }
      consume_zatca_otp: { Args: Record<PropertyKey, never>; Returns: string }
      create_contract_with_invoices: {
        Args: { p_contract: Json }
        Returns: {
          contract_id: string
          invoice_count: number
        }[]
      }
      create_disbursement_voucher: {
        Args: {
          p_amount: number
          p_expense_id: string
          p_payment_method: Database["public"]["Enums"]["voucher_payment_method"]
          p_recipient_id_number: string
          p_recipient_name: string
          p_recipient_phone: string
          p_signature_data: string
          p_transfer_reference: string
          p_work_description: string
        }
        Returns: string
      }
      cron_archive_old_access_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_auto_close_resolved_tickets: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_auto_expire_contracts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_check_contract_expiry: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_check_late_payments: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_check_slow_queries: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_check_zatca_cert_expiry: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_cleanup_old_alert_incidents: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_cleanup_old_notifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_update_overdue_invoices: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      decrypt_pii: { Args: { p_encrypted: string }; Returns: string }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      delete_fiscal_year_cascade: {
        Args: { p_fiscal_year_id: string }
        Returns: Json
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      encrypt_pii: { Args: { p_value: string }; Returns: string }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      execute_distribution: {
        Args: {
          p_account_id: string
          p_distributions?: Json
          p_fiscal_year_id?: string
          p_total_distributed?: number
        }
        Returns: Json
      }
      generate_all_active_invoices: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      generate_contract_invoices: {
        Args: { p_contract_id: string }
        Returns: number
      }
      generate_receipt_number: { Args: { p_date: string }; Returns: string }
      generate_voucher_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_active_zatca_certificate: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_beneficiary_dashboard: {
        Args: { p_fiscal_year_id?: string }
        Returns: Json
      }
      get_beneficiary_decrypted: {
        Args: { p_beneficiary_id: string }
        Returns: {
          bank_account: string
          email: string
          id: string
          name: string
          national_id: string
          notes: string
          phone: string
          share_percentage: number
          user_id: string
        }[]
      }
      get_dashboard_full_summary: {
        Args: { p_fiscal_year_id?: string }
        Returns: Json
      }
      get_dashboard_kpis: { Args: { p_fiscal_year_id?: string }; Returns: Json }
      get_expense_summary_by_type: {
        Args: { p_fiscal_year_id: string }
        Returns: {
          expense_type: string
          record_count: number
          total_amount: number
        }[]
      }
      get_income_summary_by_source: {
        Args: { p_fiscal_year_id: string }
        Returns: {
          record_count: number
          source: string
          total_amount: number
        }[]
      }
      get_max_advance_amount: {
        Args: { p_beneficiary_id: string; p_fiscal_year_id: string }
        Returns: Json
      }
      get_multi_year_summary: { Args: { p_year_ids: string[] }; Returns: Json }
      get_next_icv: { Args: Record<PropertyKey, never>; Returns: number }
      get_pii_key: { Args: Record<PropertyKey, never>; Returns: string }
      get_public_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_rate_limit_count: { Args: { p_key: string }; Returns: number }
      get_support_analytics: { Args: Record<PropertyKey, never>; Returns: Json }
      get_support_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_ticket_reply_roles: {
        Args: { p_ticket_id: string }
        Returns: {
          role: string
          sender_id: string
        }[]
      }
      get_total_beneficiary_percentage: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_year_comparison_summary: {
        Args: { p_year1_id: string; p_year2_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      html_escape: { Args: { p: string }; Returns: string }
      is_fiscal_year_accessible: {
        Args: { p_fiscal_year_id: string }
        Returns: boolean
      }
      is_ip_blocked: { Args: { p_ip: string }; Returns: boolean }
      is_own_beneficiary: {
        Args: { p_beneficiary_id: string }
        Returns: boolean
      }
      issue_document: {
        Args: {
          p_content_hash?: string
          p_doc_number?: string
          p_doc_type: string
          p_fiscal_year_id?: string
          p_page_count?: number
          p_source_id?: string
        }
        Returns: {
          doc_number: string
          issued_at: string
          verification_code: string
        }[]
      }
      log_access_event: {
        Args: {
          p_device_info?: string
          p_email?: string
          p_event_type: string
          p_metadata?: Json
          p_target_path?: string
          p_user_id?: string
        }
        Returns: undefined
      }
      log_contract_document_download: {
        Args: { p_document_id: string }
        Returns: string
      }
      lookup_by_national_id: {
        Args: { p_national_id: string }
        Returns: {
          email: string
        }[]
      }
      mark_conversation_read: {
        Args: { p_conversation_id: string }
        Returns: number
      }
      mark_ticket_notifications_read: {
        Args: { p_ticket_id: string }
        Returns: undefined
      }
      mask_audit_fields:
        | { Args: { p_data: Json }; Returns: Json }
        | { Args: { p_data: Json; p_table_name?: string }; Returns: Json }
      mask_sensitive_app_setting: { Args: { p_data: Json }; Returns: Json }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      notify_admins: {
        Args: {
          p_link?: string
          p_message: string
          p_title: string
          p_type?: string
        }
        Returns: undefined
      }
      notify_all_beneficiaries: {
        Args: {
          p_link?: string
          p_message: string
          p_title: string
          p_type?: string
        }
        Returns: undefined
      }
      notify_ops: {
        Args: {
          p_link?: string
          p_message: string
          p_title: string
          p_type?: string
        }
        Returns: undefined
      }
      notify_staff_internal: {
        Args: { p_link: string; p_message: string; p_title: string }
        Returns: undefined
      }
      notify_ticket_staff: {
        Args: {
          p_category: string
          p_exclude: string
          p_link: string
          p_message: string
          p_title: string
        }
        Returns: undefined
      }
      pay_invoice_and_record_collection: {
        Args: { p_invoice_id: string; p_paid_amount?: number }
        Returns: Json
      }
      pay_invoice_remaining_and_record_collection: {
        Args: { p_invoice_id: string; p_paid_amount?: number }
        Returns: Json
      }
      rate_support_ticket: {
        Args: { p_comment?: string; p_id: string; p_rating: number }
        Returns: undefined
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      recompute_contract_allocations: {
        Args: { p_contract_id: string }
        Returns: undefined
      }
      reopen_fiscal_year: {
        Args: { p_fiscal_year_id: string; p_reason: string }
        Returns: Json
      }
      reorder_bylaws: { Args: { items: Json }; Returns: undefined }
      request_account_link: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      reserve_icv: { Args: Record<PropertyKey, never>; Returns: Json }
      set_annual_report_publish: {
        Args: { p_fiscal_year_id: string; p_publish: boolean }
        Returns: Json
      }
      set_invoice_collectibility: {
        Args: {
          p_invoice_id: string
          p_reason: string
          p_uncollectible: boolean
        }
        Returns: undefined
      }
      set_invoice_collectibility_internal: {
        Args: {
          p_invoice_id: string
          p_reason: string
          p_uncollectible: boolean
        }
        Returns: undefined
      }
      sync_property_contract_invoice_vat: {
        Args: { p_property_id: string }
        Returns: Json
      }
      ticket_recipient_roles: {
        Args: { p_category: string }
        Returns: string[]
      }
      unpay_invoice_and_revert_collection: {
        Args: { p_invoice_id: string }
        Returns: Json
      }
      unpay_invoice_collection_internal: {
        Args: { p_invoice_id: string }
        Returns: Json
      }
      update_advance_status: {
        Args: { p_id: string; p_rejection_reason?: string; p_status: string }
        Returns: Json
      }
      update_beneficiary_self: {
        Args: { p_bank_account?: string; p_phone?: string }
        Returns: {
          bank_account: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          national_id: string | null
          notes: string | null
          phone: string | null
          share_percentage: number
          updated_at: string
          user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "beneficiaries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      upsert_contract_allocations: {
        Args: { p_allocations: Json; p_contract_id: string }
        Returns: undefined
      }
      upsert_tenant_payment:
        | {
            Args: {
              p_contract_id: string
              p_fiscal_year_id?: string
              p_notes?: string
              p_paid_months: number
              p_payment_amount?: number
              p_property_id?: string
              p_tenant_name?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_contract_id: string
              p_fiscal_year_id?: string
              p_notes?: string
              p_paid_months: number
              p_payment_amount?: number
              p_payment_date?: string
              p_property_id?: string
              p_tenant_name?: string
            }
            Returns: Json
          }
      verify_issued_document: {
        Args: { p_code: string }
        Returns: {
          doc_number: string
          doc_type: string
          issued_at: string
          page_count: number
          status: string
        }[]
      }
      verify_receipt_voucher: {
        Args: { p_code: string }
        Returns: {
          amount: number
          paid_date: string
          receipt_number: string
          status: string
        }[]
      }
      void_disbursement_voucher: {
        Args: { p_reason: string; p_voucher_id: string }
        Returns: undefined
      }
      void_official_letter: {
        Args: { p_letter_id: string }
        Returns: undefined
      }
      void_receipt_voucher: {
        Args: { p_id: string; p_reason: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "beneficiary" | "waqif" | "accountant" | "support"
      voucher_payment_method: "cash" | "bank_transfer" | "cheque" | "other"
      voucher_status: "draft" | "approved" | "void"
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
      app_role: ["admin", "beneficiary", "waqif", "accountant", "support"],
      voucher_payment_method: ["cash", "bank_transfer", "cheque", "other"],
      voucher_status: ["draft", "approved", "void"],
    },
  },
} as const
