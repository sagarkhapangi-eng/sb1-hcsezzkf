import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Member = {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  membership_date: string;
  membership_status: 'active' | 'inactive' | 'honorary';
  photo_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type GivingRecord = {
  id: string;
  member_id: string;
  amount: number;
  currency: string;
  giving_date: string;
  giving_type: 'tithe' | 'offering' | 'pledge' | 'special' | 'other';
  payment_method: 'cash' | 'check' | 'card' | 'bank_transfer' | 'online';
  reference_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Certificate = {
  id: string;
  member_id: string;
  certificate_name: string;
  certificate_type: 'baptism' | 'membership' | 'training' | 'ordination' | 'volunteer' | 'other';
  issue_date: string;
  expiry_date: string | null;
  issued_by: string | null;
  certificate_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
